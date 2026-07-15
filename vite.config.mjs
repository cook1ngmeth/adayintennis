import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.tsx"],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("node_modules/@remix-run") || id.includes("node_modules/react-router")) return "react-vendor";
          if (id.includes("node_modules/dexie")) return "storage";
          if (id.includes("node_modules/lucide-react")) return "icons";
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      injectRegister: null,
      includeAssets: ["icons/*.png", "media/**/*.webp"],
      manifest: {
        name: "Tennis Foundation",
        short_name: "Foundation",
        description: "Beginner tennis technique, footwork, body preparation, and local progress training.",
        start_url: "/skills",
        scope: "/",
        display: "standalone",
        orientation: "any",
        background_color: "#FBFAF7",
        theme_color: "#FCF4EF",
        categories: ["sports", "education", "health"],
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,woff2}"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: "/index.html",
      },
    }),
  ],
});
