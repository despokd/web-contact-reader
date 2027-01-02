import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import directusTexts from "./directus-texts.js";

// KD's theme script runs in the head, so a stored theme applies before the first paint
const themeInit = {
  name: "theme-init",
  transformIndexHtml: () => [
    {
      tag: "script",
      children: readFileSync(
        fileURLToPath(import.meta.resolve("@despokd/kd-design-system/theme-init.js")),
        "utf8"
      ),
      injectTo: "head-prepend",
    },
  ],
};

export default defineConfig({
  plugins: [vue(), themeInit, directusTexts()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    assetsDir: "assets",
  },
});
