import { defineConfig } from "vite";

export default defineConfig({
  // Relative base, so the build also works on GitHub Pages (/<repository>/).
  base: "",
  build: {
    outDir: "./dist",
    assetsDir: "static",
    // Keep modern CSS untouched: lowering `light-dark()` in the Calcite design tokens
    // for older browser targets breaks them (e.g. transparent popup background).
    target: "esnext",
  },
});
