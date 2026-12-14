// Astro puts two small inline scripts in every page (it starts the islands). The Content Security Policy of
// public/_headers only allows scripts from 'self', so after the build this adds the hash of each inline script
// to dist/_headers: the browser runs exactly those scripts and still blocks any other inline code.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname;
const headers = join(dist, "_headers");
if (!existsSync(headers)) process.exit(0);

const hashes = new Set();
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith(".html")) {
      for (const [, code] of readFileSync(path, "utf8").matchAll(
        /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g,
      )) {
        if (code.trim())
          hashes.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
      }
    }
  }
};
walk(dist);

const source = readFileSync(headers, "utf8");
const next = source.replace("script-src 'self'", `script-src 'self' ${[...hashes].join(" ")}`);
writeFileSync(headers, next);
console.log(`CSP: ${hashes.size} inline script hashes added to dist/_headers`);
