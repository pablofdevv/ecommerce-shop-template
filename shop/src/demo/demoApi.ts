import data from "./demo-data.json";

// Demo mode (VITE_DEMO=true): there is no server, so the public endpoints are answered here,
// in the browser, with the tech catalogue of scripts/gen-tech-catalog.mjs. Used for the GitHub Pages preview.

type DemoProduct = (typeof data.products)[number];

// The product images are SVG files of public/demo/products, served under the site's base path
const withBase = (path: string | null) => (path ? import.meta.env.BASE_URL + path : null);

const PAGE_SIZE = 16;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const toCard = (p: DemoProduct) => ({
  id: p.id,
  imgURL: withBase(p.imgURL),
  title: p.title,
  description: p.description,
  basePrice: p.basePrice,
  taxRate: p.taxRate,
  stock: p.stock,
});

function listProducts(params: URLSearchParams) {
  const categoryIds = params.getAll("categoryId");
  const search = (params.get("search") ?? "").trim().toLowerCase();
  const page = Math.max(1, Number(params.get("page") ?? 1));

  let items = data.products.filter(
    (p) =>
      (categoryIds.length === 0 || categoryIds.includes(p.categoryId)) &&
      (search === "" || `${p.title} ${p.description}`.toLowerCase().includes(search)),
  );
  const sort = params.get("sort");
  if (sort === "price_asc") items = [...items].sort((a, b) => a.basePrice - b.basePrice);
  if (sort === "price_desc") items = [...items].sort((a, b) => b.basePrice - a.basePrice);

  return {
    products: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toCard),
    total: items.length,
  };
}

function answer(path: string, params: URLSearchParams): Response {
  if (path === "/products") return json(listProducts(params));
  if (path === "/categories") return json(data.categories);
  if (path.startsWith("/products/")) {
    const product = data.products.find((p) => p.id === path.slice("/products/".length));
    if (!product) return json({ message: "Product not found" }, 404);
    const { categoryId: _categoryId, imgURL: _imgURL, images, ...detail } = product;
    return json({ ...detail, images: images.map((image) => withBase(image)) });
  }
  if (path === "/orders/shipping-cost") return json({ shippingCost: 8 });
  if (path === "/health") return json({ status: "ok", version: "demo", database: "demo" });
  // A visitor without a session: the same answer the real API gives
  if (path === "/auth/me" || path === "/auth/refresh")
    return json({ message: "Unauthorized" }, 401);
  return json({ message: "Demo mode: this action needs the API" }, 503);
}

export function installDemoApi(apiUrl: string) {
  const realFetch = window.fetch.bind(window);
  const base = new URL(apiUrl, window.location.href);

  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.href);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
      return realFetch(input, init);
    }
    const path = url.pathname.slice(base.pathname.replace(/\/$/, "").length) || "/";
    return answer(path, url.searchParams);
  };
}
