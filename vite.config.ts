import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * API Visual Studio / `dotnet run` profile "https" thường là https://localhost:7097 (+ http://localhost:5053).
 * UseHttpsRedirection() sẽ redirect mọi request HTTP 5053 → HTTPS 7097.
 * Nếu proxy Vite trỏ http://localhost:5053, bước follow redirect có thể làm mất header Authorization → 401.
 * Vì vậy proxy mặc định trỏ thẳng HTTPS với secure: false (cert dev tự ký).
 */
const apiDevTarget = process.env.VITE_DEV_API_PROXY ?? "https://localhost:7097";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5001,
    strictPort: true,
    proxy: {
      "/api": {
        target: apiDevTarget,
        changeOrigin: true,
        secure: false,
      },
      "/health": {
        target: apiDevTarget,
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
