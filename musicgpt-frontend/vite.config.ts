import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',      // IPv4
    port: 5174,             // puerto alto, no reservado
    strictPort: true,       // si está ocupado, da error (no cambia solo)
    proxy: {
      '/api': 'http://localhost:8080'   // tu backend
    }
  }
})
