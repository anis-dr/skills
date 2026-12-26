#!/usr/bin/env python3
"""Send task observations to a local receiver. Requires Python 3.9+."""
import argparse
import http.client
import json
import os
import re
import sys
import tempfile
import uuid
from datetime import datetime
from pathlib import Path

STATE = Path.home() / ".agents" / "friction"
PENDING = STATE / "pending"
SENSITIVE = re.compile(
    r"(?i)-----BEGIN [A-Z ]*PRIVATE KEY-----|\bBearer\s+\S+|"
    r"\b(?:password|passwd|token|api[_-]?key|secret|cookie|authorization)\s*[\"']?\s*[:=]\s*\S+|"
    r"\b(?:gh[pousr]_|github_pat_|sk-|xox[baprs]-)[\w-]{12,}|://[^/\s]+:[^/\s]+@"
)


def require(valid, message):
    if not valid:
        raise ValueError(message)


def check_text(value):
    require(not SENSITIVE.search(value), "Remove possible credentials before sending.")


def fields(data, required, optional):
    require(isinstance(data, dict) and required <= data.keys() <= required | optional,
            "Missing or unexpected fields.")
    for name, value in data.items():
        require(isinstance(value, str) and value.strip() and
                not re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", value), "Expected nonblank text.")
        check_text(value)
        if name.endswith("Id"):
            require(re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._:-]{0,199}", value), "Invalid identifier.")
        limit = 300 if name in {"threadTitle", "projectName"} else 2000
        require(len(value.encode("utf-16-le")) <= limit * 2, f"{name} is too long.")


def validate_source(source):
    fields(source, {"projectId", "projectName"}, {"threadTitle", "environmentId", "threadId"})
    require(("threadId" in source) == ("environmentId" in source), "Supply both thread and environment IDs.")


def observations(task):
    require(isinstance(task, dict), "Expected one task.")
    complaints = task.pop("complaints", None)
    require(isinstance(complaints, list) and 1 <= len(complaints) <= 2, "Expected one or two complaints.")
    shared = {key: task.pop(key) for key in ("taskId", "observedAt") if key in task}
    fields(shared, {"taskId", "observedAt"}, set())
    validate_source(task)
    stamp = shared["observedAt"]
    require(len(stamp) <= 40, "Timestamp is too long.")
    require(re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)", stamp),
            "Use an ISO timestamp with a timezone.")
    try:
        datetime.fromisoformat(stamp.replace("Z", "+00:00"))
    except ValueError:
        raise ValueError("Invalid timestamp.") from None
    result = []
    for index, complaint in enumerate(complaints):
        require(isinstance(complaint, dict), "Expected a complaint.")
        source = complaint.pop("source", task)
        if source is not task:
            validate_source(source)
        fields(complaint, {"excerpt"}, {"impact", "reproduce", "prevention"})
        key = f"{shared['taskId']}/{index}"
        result.append(dict(shared, **source, **complaint, id=str(uuid.uuid5(uuid.NAMESPACE_URL, key))))
    return result


class Offline(Exception):
    pass


def request(port, route, data=None):
    # No redirects, proxies, cookies or caller-supplied hosts.
    connection = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
    try:
        body = json.dumps(data, ensure_ascii=False).encode() if data is not None else None
        connection.request("POST" if body else "GET", "/api/friction/" + route, body,
                           {"Content-Type": "application/json"} if body else {})
        response = connection.getresponse()
        if response.status == 404 or response.status >= 500:
            raise Offline
        require(response.status == 200, f"HTTP {response.status}. Check the input and current revision.")
        result = json.loads(response.read())
        require(isinstance(result, dict), "Unexpected response.")
        if body:
            require(result.get("ok") is True, "Missing acknowledgment.")
        else:
            require({"revision", "findings", "observations"} <= result.keys(), "Unexpected triage data.")
        return result
    except (OSError, http.client.HTTPException) as error:
        raise Offline from error
    finally:
        connection.close()


def enqueue(observation):
    # Publish complete records only. A concurrent retry must never replace a different payload.
    payload = json.dumps(observation, sort_keys=True)
    path = PENDING / (str(uuid.uuid5(uuid.NAMESPACE_URL, payload)) + ".json")
    with tempfile.NamedTemporaryFile(dir=PENDING) as temp:
        temp.write(payload.encode())
        temp.flush()
        try:
            os.link(temp.name, path)
        except FileExistsError:
            pass  # Identical content already published by a retry.
    return path


def show_ignored_titles(result, position):
    # Only return matching context for the current handoff. Ignore malformed optional hints.
    titles = result.get("ignoredTitles")
    if not isinstance(titles, list):
        return
    safe = [title for title in titles if isinstance(title, str) and title.strip()
            and len(title) <= 300 and not SENSITIVE.search(title)]
    if safe:
        print(json.dumps({"complaint": position, "ignoredTitles": safe}))


def deliver(port, paths, *, capture=False):
    errors = []
    for position, path in enumerate(paths, 1):
        try:
            data = json.loads(path.read_bytes())
        except FileNotFoundError:
            continue  # A concurrent flush already delivered it.
        except json.JSONDecodeError:
            errors.append("Invalid queued JSON.")
            continue
        try:
            check_text(json.dumps(data, ensure_ascii=False))
            result = request(port, "observations", data)
            path.unlink(missing_ok=True)
            if capture:
                show_ignored_titles(result, position)
        except Offline:
            print("Receiver unavailable. Undelivered observations queued for retry.")
            break
        except ValueError as error:
            errors.append(str(error))
    if errors:
        raise ValueError(f"{len(errors)} still queued. " + "; ".join(sorted(set(errors))))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["capture", "flush", "read", "publish"])
    command = parser.parse_args().command
    require((STATE / "port").is_file(), "Recording disabled. No receiver configured.")
    raw = (STATE / "port").read_text().strip()
    require(raw.isdecimal() and 0 < int(raw) <= 65535, "Invalid receiver port.")
    port = int(raw)
    if command == "capture":
        items = observations(json.load(sys.stdin))
        PENDING.mkdir(mode=0o700, exist_ok=True)
        deliver(port, [enqueue(item) for item in items], capture=True)
    elif command == "flush":
        deliver(port, sorted(PENDING.glob("*.json")))
    elif command == "read":
        print(json.dumps(request(port, "triage"), ensure_ascii=False))
    else:
        data = json.load(sys.stdin)
        require(isinstance(data, dict) and set(data) == {"revision", "findings"}, "Invalid update.")
        check_text(json.dumps(data, ensure_ascii=False))
        print(json.dumps(request(port, "triage", data)))


if __name__ == "__main__":
    try:
        main()
    except Offline:
        sys.exit("Receiver unavailable.")
    except (OSError, ValueError) as error:
        sys.exit(str(error))
