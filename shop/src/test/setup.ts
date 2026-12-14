import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// In CI there is no .env: without this, app/api.ts has no baseUrl and the
// requests of the tests ("/auth/me") are not valid URLs outside the browser
vi.stubEnv("VITE_API_URL", "http://localhost:3000/api/v1");

// jsdom has no matchMedia. The tests ask for reduced motion, so the animated components
// (RollingNumber, TextAnimate) show their final text at once instead of animating
window.matchMedia = (query: string) =>
  ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  }) as MediaQueryList;

// jsdom has no ResizeObserver (used to animate the height of the product tabs)
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(() => {
  cleanup();
});
