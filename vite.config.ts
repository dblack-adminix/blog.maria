import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5170,
    // Разрешаем любые внешние хосты (туннели, LAN)
    allowedHosts: true,
    proxy: {
      "/api": {
        target: "http://localhost:5178",
        changeOrigin: true,
      },
      "/health": {
        target: "http://localhost:5178",
        changeOrigin: true,
      },
    },
  },
});
