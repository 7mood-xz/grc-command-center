import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

// Writes dist/sw.js with the list of every built file, so the app works offline (no PWA plugin needed).
const serviceWorker = () => {
  let outDir;
  return {
    name: "service-worker",
    apply: "build",
    configResolved: (c) => { outDir = c.build.outDir; },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((d) => d.isFile() && d.name !== "sw.js")
        .map((d) => relative(outDir, join(d.parentPath, d.name)).split("\\").join("/")).sort();
      const assets = ["./", ...files.filter((f) => f !== "index.html").map((f) => `./${f}`)];
      const version = `grc-${createHash("sha256").update(files.map((f) => f + readFileSync(join(outDir, f)).toString("base64")).join()).digest("hex").slice(0, 12)}`;
      const sw = readFileSync("src/sw.js", "utf8").replace("__VERSION__", version).replace("__ASSETS__", JSON.stringify(assets));
      writeFileSync(join(outDir, "sw.js"), sw);
    },
  };
};

// Relative base: the build works under any GitHub Pages path.
export default defineConfig({ base: "./", plugins: [react(), tailwindcss(), serviceWorker()] });
