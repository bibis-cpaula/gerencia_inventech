import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  // Testes automáticos (npm test): o jsdom simula o navegador
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
})
