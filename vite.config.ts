import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/nasa-tap': {
        target: 'https://exoplanetarchive.ipac.caltech.edu/TAP',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/nasa-tap/, ''),
      },
    },
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1800,
  },
})
