import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: funciona en GitHub Pages (/proyectoB-farmaciasCV/) y abriendo dist/ localmente
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 1500 },
})
