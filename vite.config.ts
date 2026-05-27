import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: './index.html',
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true,
  },
})
