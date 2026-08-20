import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Im Entwicklungsbetrieb geht /items an den API-Server. Dadurch benutzt
    // das Frontend überall denselben relativen Pfad und braucht keine
    // umgebungsabhängige Basis-URL.
    proxy: {
      "/items": { target: "http://localhost:4000", changeOrigin: true },
      "/health": { target: "http://localhost:4000", changeOrigin: true },
    },
  },
});
