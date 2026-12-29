import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    // Port wajib 5173: hanya origin ini (dan 3000) yang diizinkan CORS backend.
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: loadEnv(mode, process.cwd()).VITE_API_URL || 'http://localhost:8080',
        changeOrigin: true,
        // Tanpa header ini ngrok gratis membalas GET dari browser dengan halaman peringatan HTML.
        headers: { 'ngrok-skip-browser-warning': '1' },
      },
    },
  },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.ts' },
}))
