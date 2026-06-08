import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * Configuration Vite de l'interface React.
 * Le proxy garde le serveur Node comme source de verite pour les scripts Windows.
 */
export default defineConfig({
    plugins: [react()],
    server: {
        host: "127.0.0.1",
        port: 5173,
        proxy: {
            "/api": "http://127.0.0.1:4173",
            "/icons": "http://127.0.0.1:4173"
        }
    },
    build: {
        outDir: "dist",
        emptyOutDir: true
    }
});
