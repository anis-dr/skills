// Build-only. Names come from the pinned packages. A document never supplies a module or filesystem path.
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import type { IconModule } from "@thesvg/icons/types";
import type { IconArt, CatalogItem } from "../src/lib/components/ui/icon/types.ts";

const local = createRequire(import.meta.url);
const lucide = () => dirname(local.resolve("lucide-static/package.json"));
const brands = () => dirname(local.resolve("@thesvg/icons"));
type Entry = { key: string; slug: string; line: boolean };
let index: Map<string, Entry> | undefined;

// Service abbreviations that people actually use. Resource names share the service prefix.
const awsNames: Record<string, string> = {
  "simple-storage-service": "s3", "simple-queue-service": "sqs", "simple-notification-service": "sns",
  "simple-email-service": "ses", "virtual-private-cloud": "vpc", "identity-and-access-management": "iam",
  "elastic-kubernetes-service": "eks", "elastic-container-service": "ecs", "elastic-container-registry": "ecr",
  "key-management-service": "kms", "elastic-block-store": "ebs", "elastic-load-balancing": "elb",
  "res-aws-lambda-lambda-function": "lambda-function",
  "res-amazon-simple-storage-service-s3-on-outposts": "s3-on-outposts-resource",
};

function nameOf(slug: string) {
  if (slug.startsWith("aws-")) {
    const service = slug.replace(/^aws-(?:amazon-|aws-)?/, "");
    const resource = service.replace(/^(?:res-amazon-)?simple-storage-service-(?:s3-)?/, "s3-")
      .replace(/^res-amazon-simple-queue-service-/, "sqs-");
    return "aws:" + (awsNames[service] ?? resource);
  }
  return /^(azure|gcp|k8s)-/.test(slug) ? slug.replace("-", ":") : "tech:" + slug;
}

function entries() {
  if (index) return index;
  const names = new Map<string, Entry>();
  function add(key: string, slug: string, line: boolean) {
    if (names.has(key)) throw new Error("Duplicate icon name " + key);
    names.set(key, { key, slug, line });
  }
  for (const filename of readdirSync(brands()).sort()) {
    if (!filename.endsWith(".cjs") || filename === "index.cjs" || filename === "types.cjs") continue;
    const slug = filename.slice(0, -4);
    add(nameOf(slug), slug, false);
  }
  for (const filename of readdirSync(join(lucide(), "icons")).sort()) {
    if (filename.endsWith(".svg")) add("lucide:" + filename.slice(0, -4), filename.slice(0, -4), true);
  }
  index = names;
  return names;
}

function artwork({ key, slug, line }: Entry): CatalogItem {
  if (line) {
    const title = slug.replaceAll("-", " ").replace(/^./, c => c.toUpperCase());
    return { key, title, light: readFileSync(join(lucide(), "icons", slug + ".svg"), "utf8"), mask: true };
  }
  const { title, variants, svg, aliases, license } = local("@thesvg/icons/" + slug) as IconModule;
  const light = variants.light ?? svg;
  return {
    key, title, license, tags: aliases.join(" "),
    // Some logos are intended for inline HTML and omit the namespace required by standalone images.
    light: light.includes("xmlns=") ? light : light.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '),
    dark: variants.dark,
    mono: variants.mono,
  };
}

// The CLI collects credits across the server and client passes and writes them once.
function credit(source: string) {
  (globalThis as { folioIcons?: Set<string> }).folioIcons?.add(source);
}

export function icon(key: string): IconArt {
  const mono = key.endsWith(":mono");
  const entry = entries().get(mono ? key.slice(0, -5) : key);
  if (!entry) {
    const fragment = key.split(":").at(-1)!;
    const matches = [...entries().keys()].filter(k => k.endsWith(":" + fragment) || k.startsWith(key)).slice(0, 3);
    throw new Error('Unknown icon "' + key + '". ' + (matches.length ? "Try " + matches.join(", ") + ". " : "") + "Search assets/cookbook/icons.html.");
  }
  const item = artwork(entry);
  credit(entry.line ? "lucide" : "theSVG");
  if (!entry.line) credit(item.title + " (" + item.license + ") https://thesvg.org/icon/" + entry.slug);
  if (key.startsWith("aws:")) credit("aws");
  if (mono) {
    if (!item.mono) throw new Error('No monochrome artwork for "' + entry.key + '". Use "' + entry.key + '".');
    return { light: item.mono, mask: true };
  }
  return { light: item.light, dark: item.dark, mask: item.mask };
}

// Deliberate opt-in for the reference page only. Compress the SVG text before base64 encoding.
let packed: string | undefined;
export function catalog() {
  if (packed) return packed;
  for (const pack of ["theSVG", "lucide", "aws"]) credit(pack);
  const tags = JSON.parse(readFileSync(join(lucide(), "tags.json"), "utf8"));
  const items = [...entries().values()].map(entry => {
    const item = artwork(entry);
    if (entry.line) item.tags = tags[entry.slug]?.join(" ");
    return item;
  });
  packed = gzipSync(JSON.stringify(items), { level: 9 }).toString("base64");
  return packed;
}

export function iconCredits(sources: Set<string>) {
  if (!sources.size) return "";
  const notices = [...sources].sort().map(source => {
    if (source === "lucide") return readFileSync(join(lucide(), "LICENSE"), "utf8");
    if (source === "theSVG") return readFileSync(join(brands(), "../LICENSE"), "utf8");
    if (source === "aws") return "AWS Architecture Icons © Amazon Web Services. https://aws.amazon.com/architecture/icons/ · CC BY-ND 2.0 https://creativecommons.org/licenses/by-nd/2.0/";
    return source;
  });
  return "<!-- Icon credits\n" + notices.join("\n").replaceAll("--", "–") + "\n-->";
}
