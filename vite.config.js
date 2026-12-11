import { resolve } from "node:path";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/index.js"),
      name: "Ytils",
      fileName: "js-ytils",
    },
    minify: false, // Keep library readable; downstream bundlers will minify it anyway
    sourcemap: true,
    emptyOutDir: true,
    rollupOptions: {},
  },
  plugins: [dts()],
});
