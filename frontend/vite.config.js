import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
        runtimeCaching: [
          {
            urlPattern: /^https?:\/\/.*\/api\/v1\/dishes/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'dishes-cache', expiration: { maxAgeSeconds: 300 } },
          },
          {
            urlPattern: /^https?:\/\/.*\/api\/v1\/categories/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'categories-cache', expiration: { maxAgeSeconds: 3600 } },
          },
          {
            urlPattern: /^https?:\/\/.*\/api\/v1\/tables/,
            handler: 'NetworkFirst',
            options: { cacheName: 'tables-cache', expiration: { maxAgeSeconds: 60 } },
          },
        ],
      },
      manifest: {
        name: 'CHIC-BOUF',
        short_name: 'ChicBouf',
        description: 'Application de gestion de restaurant',
        theme_color: '#FF6B6B',
        background_color: '#F8F9FA',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: '/icons/icon-192.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
    }),
  ],
  server: {
    proxy: { '/api': 'http://localhost:8000' },
  },
});
