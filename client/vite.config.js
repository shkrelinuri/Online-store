import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => ({
  // The demo lives in a folder of a static site, so its paths are relative.
  base: loadEnv(mode, import.meta.dirname, 'VITE_').VITE_DEMO === 'true' ? './' : '/',
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:5000' }, fs: { allow: ['..'] } },
}))
