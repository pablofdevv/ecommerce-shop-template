/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The unit tests use the real react-router (MemoryRouter); only the Astro build swaps it, see astro.config.mjs
export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ["react", "react-dom", "react-hook-form", "@hookform/resolvers", "zod"] },
  css: { transformer: "lightningcss", lightningcss: { drafts: { customMedia: true } } },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    exclude: ["node_modules", "dist", ".astro"],
    coverage: { reporter: ["text", "lcov"] }, // lcov for SonarQube Cloud
  },
});
