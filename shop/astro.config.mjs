// @ts-check
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";

// The VITE_* variables come from the .env files and from the environment (the pipeline sets them).
// Astro only compiles the ones in .env files into the browser code, so the others are defined here.
const mode = process.argv.includes("dev") ? "development" : "production";
const env = {
  ...loadEnv(mode, process.cwd(), "VITE_"),
  ...Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith("VITE_"))),
};
const publicKeys = [
  "VITE_API_URL",
  "VITE_APP_VERSION",
  "VITE_RECAPTCHA_SITE_KEY",
  "VITE_DEMO",
  "VITE_CHATBOT_URL",
];

// GitHub Pages serves the site under /<repo>/: the workflow sets VITE_BASE
const base = env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  trailingSlash: "ignore",
  integrations: [react()],
  server: { port: 5173 }, // shop on 5173
  devToolbar: { enabled: false },
  vite: {
    define: Object.fromEntries(
      publicKeys.map((key) => [`import.meta.env.${key}`, JSON.stringify(env[key])]),
    ),
    resolve: {
      alias: {
        // Astro makes one page per route, so the shop does not need a client-side router
        "react-router": fileURLToPath(new URL("./src/astro/router.tsx", import.meta.url)),
      },
      // Our component library (packages/ui) uses the React and the form libraries of this app, never its own
      dedupe: ["react", "react-dom", "react-hook-form", "@hookform/resolvers", "zod"],
    },
    // Lightning CSS (comes with Vite) understands @custom-media: see src/styles/breakpoints.css
    css: { transformer: "lightningcss", lightningcss: { drafts: { customMedia: true } } },
  },
});
