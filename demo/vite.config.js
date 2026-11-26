import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: el sitio generado en dist/ funciona desde cualquier carpeta
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 1500 },
})
