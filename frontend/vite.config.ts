import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Use IPv4 wildcard so both 127.0.0.1 and localhost work reliably on Windows.
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      // Forward API calls to FastAPI during local dev.
      // This lets the browser stay same-origin (no CORS needed for /todos).
      "/todos": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/health": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});

