import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/private/**",
        "**/*.private.json",
        "**/*.docx",
      ],
    },
  },
  base: "./",
  esbuild: { jsx: "automatic" },
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Glockenspiel",
        short_name: "Glockenspiel",
        theme_color: "#077e77",
        display: "standalone",
        icons: [192, 512].map((n) => ({
          src: n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 8000000,
        globPatterns: ["**/*.{svg,js,css,html,woff2,png,txt}"],
      },
    }),
  ],
});
