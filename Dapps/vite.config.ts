import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['go.19930910.xyz','127.0.0.1','47.86.230.132'] // Add your host here
  }
})
