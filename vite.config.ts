import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"
const backend = { target: process.env.BACKEND_ORIGIN || "http://16.16.167.0:8000", changeOrigin: true }

export default defineConfig({
  server: { proxy: { "/api/v1": backend, "/health": backend } },
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
