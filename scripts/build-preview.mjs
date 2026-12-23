/**
 * Builds preview/index.html: the whole Metro showcase in one self-contained file (React, code and CSS inlined).
 * Handy for sharing a link or opening the showcase without running a server.
 *   npm run preview
 */
import { build } from "esbuild";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const result = await build({
  stdin: {
    contents: `
      import "./src/app/globals.css";
      import { createRoot } from "react-dom/client";
      import App from "./src/components/Shell";
      createRoot(document.getElementById("root")).render(<App />);
    `,
    loader: "tsx",
    resolveDir: root,
  },
  bundle: true,
  minify: true,
  format: "iife",
  jsx: "automatic",
  target: ["es2020"],
  outdir: "out-preview",
  write: false,
  // Browsers have no `process`: every variable the app reads needs a value here, or the page stops at the first one.
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_BASE_PATH": '""',
    "process.env.NEXT_PUBLIC_SITE_URL": '""',
  },
  logLevel: "warning",
  logOverride: { "unsupported-directive": "silent" },
  // The single-file preview inlines the Selawik fonts (src/app/fonts) as data URLs.
  loader: { ".woff2": "dataurl" },
});

// No public folder next to a single file: the small pictures travel inside it (read by src/lib/photos.ts).
const small = join(root, "public", "photos", "s");
const photos = Object.fromEntries(
  readdirSync(small).map((f) => [
    f.replace(/\.webp$/, ""),
    `data:image/webp;base64,${readFileSync(join(small, f)).toString("base64")}`,
  ]),
);

const js = result.outputFiles.find((f) => f.path.endsWith(".js")).text;
const css = result.outputFiles.find((f) => f.path.endsWith(".css")).text;
const fonts =
  "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&family=Bebas+Neue&family=Orbitron:wght@500;800&family=Playfair+Display:ital,wght@1,700&family=Righteous&family=Space+Grotesk:wght@500;700&display=swap";

const html = `<!doctype html>
<html lang="tr" data-layout="tablet">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#1f0068" />
<title>Windows 8.1 Metro</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${fonts}" />
<style>${css.replace(/<\/style/gi, "<\\/style")}</style>
</head>
<body>
<div id="root"></div>
<script>globalThis.__photos = ${JSON.stringify(photos)};</script>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body>
</html>
`;

mkdirSync(join(root, "preview"), { recursive: true });
writeFileSync(join(root, "preview", "index.html"), html);
console.log(`preview/index.html · ${(html.length / 1024).toFixed(0)} KB`);
