import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
    plugins: [
        laravel({
            input: ["resources/js/main.tsx"],
            refresh: true,
        }),
        react(),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./resources/js"),
        },
    },
    build: {
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
            output: {
                manualChunks: {
                    "vendor-core": ["react", "react-dom", "react-router-dom"],
                    "vendor-ui": ["framer-motion", "lucide-react", "clsx", "tailwind-merge"],
                    "vendor-data": ["@tanstack/react-query", "axios", "date-fns"],
                    "vendor-charts": ["recharts"],
                },
            },
        },
    },
    server: {
        host: "::",
        port: 5173,
        hmr: {
            host: "localhost",
        },
        proxy: {
            "/api": {
                target: "http://localhost:8085",
                changeOrigin: true,
            },
            "/storage": {
                target: "http://localhost:8085",
                changeOrigin: true,
            },
        },
    },
});
