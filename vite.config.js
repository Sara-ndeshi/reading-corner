import { resolve } from "path";
import { defineConfig } from "vite";

// https://vite.dev
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        book: resolve(__dirname, "book.html"),
        readingCorner: resolve(__dirname, "my-reading-corner.html"),
      },
    },
  },
});
