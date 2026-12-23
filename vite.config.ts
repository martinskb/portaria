import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Portaria - Encomendas',
        short_name: 'Portaria',
        lang: 'pt-BR',
        start_url: '/',
        display: 'standalone',
        background_color: '#1849a9',
        theme_color: '#1849a9',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      // Só o app shell é cacheado; chamadas ao Supabase sempre vão à rede.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}', 'assets/*latin-{wght,700}-normal*.woff2'], navigateFallback: '/index.html' },
    }),
  ],
})
