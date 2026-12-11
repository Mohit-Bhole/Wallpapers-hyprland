import { defineConfig } from "vite";

// base must match the repository name, or every asset 404s on GitHub Pages
export default defineConfig({
  base: "/wallpaper-collection/",
  build: { outDir: "dist", emptyOutDir: true },
});
