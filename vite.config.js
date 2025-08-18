import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  base: '/elena/', // Имя вашего репозитория
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

