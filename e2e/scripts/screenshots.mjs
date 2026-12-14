// Takes the portfolio screenshots of the shop (desktop and mobile, 2x/3x resolution).
// Start the demo first (see shop/README or the pages workflow), then:
//   cd e2e && SHOP_URL=http://127.0.0.1:4188/ecommerce-shop-template/ node scripts/screenshots.mjs
import { chromium, devices } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const BASE = (process.env.SHOP_URL ?? "http://127.0.0.1:4188/ecommerce-shop-template/").replace(
  /\/?$/,
  "/",
);
const OUT = fileURLToPath(new URL("../../docs/screenshots/", import.meta.url));
mkdirSync(OUT, { recursive: true });

const PRODUCT = "products/d0000000-0000-4000-8000-000000000001"; // Silla Nora
const CATEGORY = "categories/c0000000-0000-4000-8000-000000000003"; // Sofás

async function ready(page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page
    .waitForFunction(
      () => [...document.images].every((i) => i.complete && i.naturalWidth > 0),
      null,
      { timeout: 20000 },
    )
    .catch(() => console.warn("  (alguna imagen no cargó a tiempo)"));
  await page.waitForTimeout(500);
}

async function shot(page, name, options = {}) {
  await ready(page);
  await page.screenshot({ path: `${OUT}${name}.png`, ...options });
  console.log("ok", name);
}

const browser = await chromium.launch();

// ---- Desktop 1440x900 @2x ----
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: "es-ES",
  });
  const page = await context.newPage();

  await page.goto(BASE);
  await shot(page, "01-catalog");
  await shot(page, "02-catalog-full", { fullPage: true });

  await page
    .getByRole("button", { name: /filtros/i })
    .first()
    .click()
    .catch(() => {});
  await page.waitForTimeout(400);
  await shot(page, "03-filters");
  await page.keyboard.press("Escape");

  await page.goto(`${BASE}${CATEGORY}`);
  await shot(page, "04-category");

  await page.goto(`${BASE}${PRODUCT}`);
  await shot(page, "05-product");

  await page
    .getByRole("button", { name: /añadir|agregar/i })
    .first()
    .click()
    .catch(() => console.warn("  (sin botón de añadir)"));
  await page.waitForTimeout(500);
  await page.goto(`${BASE}cart`);
  await shot(page, "06-cart");

  await page.goto(`${BASE}about`);
  await shot(page, "07-about");
  await page.goto(`${BASE}login`);
  await shot(page, "08-login");
  await context.close();
}

// ---- Mobile 390x844 @3x ----
{
  const context = await browser.newContext({ ...devices["iPhone 14"], locale: "es-ES" });
  const page = await context.newPage();
  await page.goto(BASE);
  await shot(page, "m1-catalog");
  await page.goto(`${BASE}${PRODUCT}`);
  await shot(page, "m2-product");
  await page.goto(`${BASE}login`);
  await shot(page, "m3-login");
  await context.close();
}

await browser.close();
console.log(`Capturas en ${OUT}`);
