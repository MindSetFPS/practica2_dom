import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    host: true,
    allowedHosts: ['ryzen-5600x-32gb-rtx-3060.tail8103d0.ts.net', 'localhost'],
    proxy: {
      '/api': {
        target: 'http://server:3001',
        changeOrigin: true
      }
    }
  }
})
