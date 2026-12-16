// SvelteKit app that prerenders one document (FOLIO_DOC) into one self-contained page. scripts/build.ts
// sets the environment and runs this config; see SKILL.md. Kit 3 reads its options from here, not svelte.config.js.
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { mdsvex } from "mdsvex";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { bundledLanguagesInfo } from "shiki";
import { defineConfig } from "vite";
import { blocks } from "./plugins/blocks.ts";
import { cite } from "./plugins/cite.ts";
import { d2 } from "./plugins/d2.ts";
import { divs } from "./plugins/divs.ts";
import { escapeMarkdown } from "./plugins/escape.ts";
import { fences, islandLangs } from "./plugins/fences.ts";
import { figures } from "./plugins/figures.ts";
import { catalog, icon } from "./plugins/icons.ts";
import { math, mathStyles } from "./plugins/math.ts";
import { frontmatter, page } from "./plugins/page.ts";

const doc = process.env.FOLIO_DOC ?? "";
const out = process.env.FOLIO_OUT ?? "";
const appDir = fileURLToPath(new URL(".", import.meta.url));
const appPkg = fileURLToPath(new URL("./package.json", import.meta.url));
const uiDir = fileURLToPath(new URL("./src/lib/components/ui", import.meta.url));
const utilsFile = fileURLToPath(new URL("./src/lib/utils.ts", import.meta.url));
const stub = (f) => fileURLToPath(new URL(`./src/stubs/${f}`, import.meta.url));
const isDoc = (file) => /\.(md|svx)$/i.test(file ?? "");

const markdown = mdsvex({
  extensions: [".svx", ".md"],
  highlight: false,
  smartypants: false,
  frontmatter: { type: "yaml", marker: "-", parse: frontmatter },
  remarkPlugins: [blocks, figures, cite, fences, page, math, escapeMarkdown],
});

// Collect only the document and the components it actually imports (local .svelte/.ts files and $ui/* components)
// so Tailwind scans every class the page uses without crawling sibling HTML builds or unused UI components.
const collectSources = (entry) => {
  if (!entry || !existsSync(entry)) return { files: [], sdk: false };
  let sdk = false;
  const visited = new Set();
  const queue = [entry];
  const pushFile = (file) => {
    if (existsSync(file) && statSync(file).isFile() && !visited.has(file)) {
      visited.add(file);
      queue.push(file);
    }
  };
  const pushUiDir = (name) => {
    const dir = join(uiDir, name);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) return;
    for (const item of readdirSync(dir)) {
      if (/\.(svelte|ts|js)$/.test(item)) pushFile(join(dir, item));
    }
  };
  const resolveLocal = (base, spec) => {
    const raw = resolve(base, spec);
    for (const candidate of [raw, `${raw}.svelte`, `${raw}.ts`, `${raw}.js`, join(raw, "index.ts"), join(raw, "index.js")]) {
      if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
    }
    return undefined;
  };
  visited.add(entry);
  while (queue.length > 0) {
    const file = queue.shift();
    const text = readFileSync(file, "utf8");
    const base = dirname(file);
    for (const match of text.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)) {
      const spec = match[1];
      if (!spec) continue;
      if (spec.startsWith("@ui-sdk/")) {
        // Folio supplies its own component styles. The SDK theme targets the same slots
        // and would introduce extra padding in panels, controls and image viewports.
        if (file.startsWith(uiDir + sep)) sdk = "folio";
        else sdk ||= "default";
      }
      const uiMatch = /^(?:\$ui|[#$]lib\/components\/ui)\/([a-z0-9-]+)/.exec(spec);
      if (uiMatch) {
        pushUiDir(uiMatch[1]);
      } else if (spec.startsWith(".")) {
        const target = resolveLocal(base, spec);
        if (target) pushFile(target);
      }
    }
  }
  return { files: [...visited], sdk };
};

// The client re-highlights only the languages the document's diff islands use; fences.ts collects them while the
// document compiles, which happens before Pierre's `shiki/langs` import is resolved.
const langsModule = () => {
  const entries = [...islandLangs].flatMap((lang) => {
    const info = bundledLanguagesInfo.find((l) => l.id === lang || l.aliases?.includes(lang));
    return info === undefined ? [] : [info.id, ...(info.aliases ?? [])].map((k) => `${JSON.stringify(k)}: () => import("shiki/langs/${info.id}.mjs")`);
  });
  return `export const bundledLanguages = {${entries.join(",")}};`;
};

export default defineConfig({
  logLevel: "silent",
  define: { "import.meta.env.FOLIO_PROBE": JSON.stringify(process.env.FOLIO_PROBE === "1") },
  plugins: [
    {
      name: "folio",
      enforce: "pre",
      async resolveId(source, importer) {
        if (source.startsWith("$icons/")) return "\0" + source;
        if (source === "shiki/langs") return "\0island-langs";
        // The pseudo grammar is registered with Pierre directly (src/lib/pierre.ts), not through `shiki/langs`.
        if (source === "./pseudo.ts" && importer?.endsWith("pierre.ts") && !islandLangs.has("pseudo")) return stub("empty.ts");
        // Pierre lazily imports its Highlights backend (265 kB); the island never selects it.
        if (/backends\/highlights\.js$/.test(source) && importer?.includes("@pierre/diffs")) return stub("empty.ts");
        // Let documents and sibling .svelte files outside app/ import packages installed in app/ (e.g. @lucide/svelte).
        if (
          importer &&
          !importer.startsWith(appDir) &&
          !source.startsWith(".") &&
          !source.startsWith("/") &&
          !source.startsWith("$") &&
          !source.startsWith("\0")
        ) {
          const resolved = await this.resolve(source, appPkg, { skipSelf: true });
          if (resolved) return resolved;
        }
        return null;
      },
      load(id) {
        if (id.endsWith("/katex/dist/katex.min.css")) return mathStyles(id);
        if (id === "\0island-langs") return langsModule();
        if (id.endsWith(".d2")) {
          // Sibling diagrams use the same compiler, icon resolver and target IDs as Markdown fences.
          const { svg, ids, legend } = d2(readFileSync(id, "utf8"), id, 0, "interactive", 12);
          if (legend.length) this.error("Use a fenced D2 figure for a legend.");
          return "export default " + JSON.stringify({ svg, ids: [...ids] }) + ";";
        }
        if (!id.startsWith("\0$icons/")) return null;
        const key = id.slice("\0$icons/".length);
        return "export default " + JSON.stringify(key === "catalog" ? catalog() : icon(key)) + ";";
      },
      transform(code, id) {
        if (id.split("?")[0].endsWith("/src/app.css") && code.includes("/* __FOLIO_SOURCES__ */")) {
          const { files, sdk } = collectSources(doc);
          if (!sdk) code = code.replace(/^@import "@ui-sdk\/core\/[^"]+".*$/gm, "");
          else if (sdk === "folio") code = code.replace(/^@import "@ui-sdk\/core\/web\.css".*$/m, "");
          const directives = files
            .map((file) => `@source ${JSON.stringify(file)};`)
            .join("\n");
          return { code: code.replace("/* __FOLIO_SOURCES__ */", directives), map: null };
        }
        return null;
      },
    },
    tailwindcss(),
    sveltekit({
      extensions: [".svelte", ".svx", ".md"],
      // `::: kind` lines become HTML comments before mdsvex parses the document; see plugins/divs.ts.
      preprocess: [{ name: "folio", markup: (o) => (isDoc(o.filename) ? markdown.markup({ ...o, content: divs(o.content, o.filename) }) : undefined) }],
      adapter: adapter({ pages: join(out, "site"), assets: join(out, "site") }),
      outDir: join(out, "kit"),
      output: { bundleStrategy: "inline" },
      inlineStyleThreshold: Number.POSITIVE_INFINITY,
      // One page: links and images in the document are not routes of this app.
      prerender: { crawl: false },
    }),
  ],
  resolve: {
    alias: [
      { find: /^\$doc$/, replacement: doc },
      { find: /^\$ui\/utils$/, replacement: utilsFile },
      { find: /^\$ui\/(.*)$/, replacement: `${uiDir}/$1` },
      ...["shiki/engine/oniguruma", "shiki/wasm", "@pierre/highlights/themes/loader", "@pierre/theming/themes"].map((find) => ({ find, replacement: stub("empty.ts") })),
    ],
    // Components next to the document resolve `svelte` from this app, not from the document's folder.
    dedupe: ["svelte"],
  },
  server: { fs: { allow: [dirname(doc)] } },
});
