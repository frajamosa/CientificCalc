import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // El prefijo vacío incluye también las variables de entorno del proceso.
  const entorno = loadEnv(mode, import.meta.dirname, '')
  const servidor = {
    port: Number(entorno.PUERTO_FRONTEND || 5173),
    strictPort: true,
    proxy: { '/api': entorno.URL_BACKEND || 'http://localhost:3001' },
  }

  return {
    plugins: [react()],
    server: servidor,
    preview: servidor,
    test: {
      environment: 'jsdom',
      setupFiles: './pruebas/preparar.js',
      include: ['pruebas/**/*.test.{js,jsx}'],
    },
  }
})
