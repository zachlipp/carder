import { build } from "esbuild";
import { cpSync } from "node:fs";

const common = { bundle: true, target: "firefox140", outdir: "dist", sourcemap: true };

await build({
  ...common,
  entryPoints: {
    background: "src/background/index.ts",
    sidebar: "src/sidebar/index.ts",
  },
  format: "esm",
});

await build({
  ...common,
  entryPoints: { extract: "src/extract/page.ts" },
  format: "iife",
});

cpSync("static", "dist", { recursive: true });
