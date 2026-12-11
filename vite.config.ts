import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { developmentVideoCache } from "./src/lib/development-video.ts";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Stage updates so the app can activate them automatically between edits.
      registerType: "prompt",
      includeAssets: ["icon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Bumpora — Pregnancy, together.",
        short_name: "Bumpora",
        description: "Your little one. Your wellbeing. Your journey, together.",
        theme_color: "#fbf6ee",
        background_color: "#fbf6ee",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icon-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        clientsClaim: true,
        globPatterns: ["**/*.{js,css,html,svg,png,jpg,webp,woff2,glb}"],
        maximumFileSizeToCacheInBytes: 4000000,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ sameOrigin, url, request }) =>
              sameOrigin &&
              url.pathname.startsWith("/media/development/") &&
              url.pathname.endsWith(".mp4") &&
              (request.destination === "video" || request.headers.has("range")),
            handler: "CacheFirst",
            options: {
              cacheName: developmentVideoCache,
              cacheableResponse: { statuses: [200] },
              rangeRequests: true,
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id: string) =>
          /node_modules\/(three|@react-three|three-stdlib)/.test(id)
            ? "three"
            : undefined,
      },
    },
  },
});
