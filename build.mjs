import { build } from "esbuild";
import { cpSync } from "node:fs";

await build({
  entryPoints: {
    background: "src/background/index.ts",
    sidebar: "src/sidebar/index.ts",
  },
  bundle: true,
  format: "esm",
  target: "firefox140",
  outdir: "dist",
  sourcemap: true,
});

cpSync("static", "dist", { recursive: true });
