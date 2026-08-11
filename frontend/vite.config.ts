import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    include: [
      'react', 'react-dom', 'react-router',
      'echarts', 'echarts-for-react',
      'leaflet', 'react-leaflet',
      '@xyflow/react', 'lucide-react',
      'framer-motion', 'axios', 'zustand'
    ],
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/api/v1/ws': {
        target: 'ws://127.0.0.1:8000',
        ws: true,
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          // React core
          'vendor-react': ['react', 'react-dom', 'react-router'],
          // Charts
          'vendor-echarts': ['echarts', 'echarts-for-react'],
          // Map
          'vendor-leaflet': ['leaflet', 'react-leaflet'],
          // Flow graph
          'vendor-flow': ['@xyflow/react'],
          // Utilities
          'vendor-utils': ['axios', 'zustand', '@tanstack/react-query', 'date-fns', 'lucide-react'],
        },
      },
    },
  },
})
