import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Ini adalah bagian terpenting
      "@": path.resolve(__dirname, "./src"),
    },
  },
})