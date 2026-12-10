import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";


// customer website runs on port 5173.
// localhost:5173/admin is sent to the admin app (port 5174), so both apps open on the same address.
// both get their data from the Express server on port 5000
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            "/admin": {
                target: "http://localhost:5174",
                changeOrigin: true,
                rewrite: (path) => (path === "/admin" ? "/admin/" : path)
            }
        }
    }
});
