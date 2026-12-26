"""Exercise the installed command against a disposable loopback receiver."""
import json
import os
import subprocess
import sys
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path


TASK = dict(taskId="task-7", projectId="acme", projectName="Acme",
            observedAt="2026-12-26T03:00:00Z",
            complaints=[dict(excerpt="The test database was missing.", impact="Two retries.",
                             reproduce="Run tests after setup.", prevention="Create the test database.")])


class Receiver(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        self.server.requests.append((self.path, None))
        self.reply(200, dict(revision=7, checkedAt=None, observations=[], findings=[]))

    def do_POST(self):
        data = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.server.requests.append((self.path, data))
        self.reply(*self.server.answer)

    def reply(self, status, data):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())


class FrictionTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.home = Path(folder.name)
        self.state = self.home / ".agents" / "friction"
        self.state.mkdir(parents=True)
        self.server = HTTPServer(("127.0.0.1", 0), Receiver)
        self.addCleanup(self.server.server_close)
        self.server.requests = []
        self.server.answer = (200, dict(ok=True, duplicate=False))
        worker = threading.Thread(target=self.server.serve_forever, args=(0.02,), daemon=True)
        worker.start()
        self.addCleanup(self.server.shutdown)
        (self.state / "port").write_text(str(self.server.server_port))

    def cli(self, command, data=None, code=0):
        result = subprocess.run([sys.executable, "-B", str(Path(__file__).with_name("friction.py")), command],
                                env=dict(os.environ, HOME=str(self.home)), input=json.dumps(data),
                                text=True, capture_output=True, timeout=10)
        self.assertEqual(result.returncode, code, result.stderr)
        return result.stdout + result.stderr

    def pending(self):
        return list((self.state / "pending").glob("*.json"))

    def test_two_distinct_observations_one_task_and_stable_replay(self):
        task = dict(TASK, environmentId="local", threadId="thread:42", threadTitle="Fix tests",
                    complaints=TASK["complaints"] + [dict(excerpt="The setup guide was stale.")])
        self.cli("capture", task)
        self.server.answer = (200, dict(ok=True, duplicate=True))
        self.cli("capture", task)
        first, second, *replay = self.server.requests
        self.assertEqual([first, second], replay)
        self.assertEqual(first[0], "/api/friction/observations")
        self.assertEqual(second[1]["threadId"], "thread:42")
        self.assertEqual({first[1]["taskId"], second[1]["taskId"]}, {"task-7"})
        self.assertNotEqual(first[1]["id"], second[1]["id"])
        self.assertEqual(self.pending(), [])

    def test_distinct_sources_share_one_task_without_inheriting_thread_metadata(self):
        source = dict(projectId="web", projectName="Website", environmentId="local", threadId="thread:55")
        task = dict(TASK, environmentId="local", threadId="thread:42", threadTitle="Fix tests",
                    complaints=TASK["complaints"] + [dict(excerpt="The screenshot was unstyled.", source=source)])
        self.cli("capture", task)
        first, second = [data for _, data in self.server.requests]
        self.assertEqual(first["threadId"], "thread:42")
        self.assertEqual(first["taskId"], second["taskId"])
        self.assertEqual({key: second[key] for key in source}, source)
        self.assertNotIn("threadTitle", second)
        self.assertNotIn("source", second)

    def test_offline_concurrent_capture_and_flush(self):
        self.server.answer = (404, {})
        with ThreadPoolExecutor(4) as pool:
            results = list(pool.map(lambda n: self.cli("capture", dict(TASK, taskId=str(n))), range(4)))
        self.assertTrue(all("queued" in r for r in results))
        self.assertEqual(len(self.pending()), 4)
        self.assertTrue(all(p.stat().st_mode & 0o077 == 0 for p in self.pending()))
        self.server.answer = (200, dict(ok=True, duplicate=False))
        self.cli("flush")
        self.cli("flush")
        self.assertEqual(self.pending(), [])
        self.assertCountEqual(self.server.requests[:4], self.server.requests[4:])

    def test_retry_does_not_overwrite_unacknowledged_evidence(self):
        self.server.answer = (503, {})
        self.cli("capture", TASK)
        self.cli("capture", TASK)
        self.assertEqual(len(self.pending()), 1)
        self.cli("capture", dict(TASK, complaints=[dict(excerpt="Changed evidence.")]))
        queued = [json.loads(path.read_bytes()) for path in self.pending()]
        self.assertCountEqual([q["excerpt"] for q in queued],
                              ["The test database was missing.", "Changed evidence."])
        self.assertEqual(queued[0]["id"], queued[1]["id"])

    def test_validation_precedes_writes(self):
        for invalid in [dict(threadId="no-environment"), dict(complaints=TASK["complaints"] * 3),
                        dict(complaints=[dict(excerpt="a", source=dict(projectId="web", projectName="Web", taskId="other"))]),
                        dict(threadTitle="password=hunter2"), dict(projectId="../escape"),
                        dict(observedAt="yesterday"), dict(complaints=[dict(excerpt="a", role="x")]), dict(complaints=[{}, {}]), dict(transcript="private")]:
            self.assertNotIn("hunter2", self.cli("capture", dict(TASK, **invalid), 1))
        self.assertEqual(self.server.requests, [])
        self.assertEqual(self.pending(), [])

    def test_disabled_by_default(self):
        (self.state / "port").unlink()
        self.cli("capture", TASK, 1)
        self.assertEqual(self.server.requests, [])
        self.assertEqual(self.pending(), [])

    def test_capture_identifies_ignored_causes_per_complaint(self):
        self.server.answer = (200, dict(ok=True, ignoredTitles=["Missing database"], private="other"))
        other = dict(excerpt="Another problem", source=dict(projectId="web", projectName="Web"))
        result = self.cli("capture", dict(TASK, complaints=TASK["complaints"] + [other]))
        self.assertEqual([json.loads(line) for line in result.splitlines()], [
            {"complaint": 1, "ignoredTitles": ["Missing database"]},
            {"complaint": 2, "ignoredTitles": ["Missing database"]},
        ])
        self.assertEqual(self.pending(), [])

    def test_ignore_hints_do_not_leak_through_flush_or_prevent_acknowledgment(self):
        self.server.answer = (503, {})
        self.cli("capture", TASK)
        self.server.answer = (200, dict(ok=True, ignoredTitles=["Missing database"]))
        self.assertEqual(self.cli("flush"), "")
        for titles in ["other", None, [None, " ", "password=hunter2", "x" * 301]]:
            self.server.answer = (200, dict(ok=True, ignoredTitles=titles))
            self.assertEqual(self.cli("capture", TASK), "")
        self.assertEqual(self.pending(), [])

    def test_only_explicit_acknowledgment_clears_pending(self):
        for status in (302, 409, 200):
            self.server.answer = (status, dict(error="private content"))
            self.assertNotIn("private content", self.cli("capture", TASK, 1))
            self.assertEqual(len(self.pending()), 1)
        self.assertEqual(len(self.server.requests), 3)

    def test_read_only_and_stale_update(self):
        self.assertEqual(json.loads(self.cli("read"))["revision"], 7)
        self.server.answer = (409, {})
        change = dict(revision=7, findings=[])
        self.assertIn("409", self.cli("publish", change, 1))
        self.assertEqual(self.server.requests, [("/api/friction/triage", None),
                                               ("/api/friction/triage", change)])
        self.assertEqual(self.pending(), [])
