import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      "/chat": {
        target: "http://localhost:8018",
        changeOrigin: true
      },
      "/health": {
        target: "http://localhost:8018",
        changeOrigin: true
      }
    }
  }
});
