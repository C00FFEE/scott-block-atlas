import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  // 支持通过 VITE_BASE_PATH 环境变量适配 GitHub Pages 子路径，默认使用相对路径 './' 兼容各类静态托管
  const basePath = env.VITE_BASE_PATH || './';

  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icons/*.png', 'images/*.{png,jpg}', 'images/camp/*.jpg'],
        manifest: {
          name: "方块炫卡图鉴 · Scott's Block Atlas",
          short_name: 'Block Atlas',
          description: 'Scott 专属零压力方块世界英文词汇收集图鉴（听力 + 认读双频道）',
          theme_color: '#182334',
          background_color: '#182334',
          display: 'standalone',
          orientation: 'any',
          start_url: '.',
          icons: [
            {
              src: 'icons/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: 'icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          // 缓存所有静态资源、像素插画与离线语音 MP3
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,json,woff2}'],
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.includes('/audio/'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'scott-atlas-audio-v1',
                expiration: {
                  maxEntries: 500,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
    ],
  };
});
