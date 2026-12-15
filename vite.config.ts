import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'SaherIslam — Quran, Tajweed & Islamic Learning',
        short_name: 'SaherIslam',
        description: 'Memorize the Quran, perfect your tajweed, learn Arabic, pray on time.',
        theme_color: '#0f5132',
        background_color: '#0b1f17',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        runtimeCaching: [
          { urlPattern: /^https:\/\/api\.(quran|qurancdn)\.com\//, handler: 'StaleWhileRevalidate', options: { cacheName: 'quran-api', expiration: { maxEntries: 2000 } } },
          { urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/gh\/fawazahmed0\//, handler: 'CacheFirst', options: { cacheName: 'hadith', expiration: { maxEntries: 300 } } },
          { urlPattern: /\.mp3$/, handler: 'CacheFirst', options: { cacheName: 'audio', expiration: { maxEntries: 600 }, rangeRequests: true, cacheableResponse: { statuses: [0, 200] } } },
          { urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, handler: 'CacheFirst', options: { cacheName: 'fonts' } },
        ],
      },
    }),
  ],
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 2500 },
})
