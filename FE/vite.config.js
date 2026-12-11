import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // In development, any request to /api is forwarded to the Express server.
    // The browser thinks everything is one site, so cookies "just work" (no CORS headaches).
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
