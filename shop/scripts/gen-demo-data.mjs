// Builds src/demo/demo-data.json from database/seed.sql, so the demo shows the same catalogue as the real seed.
// Run it again after editing the seed:  node scripts/gen-demo-data.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url);
const sql = readFileSync(new URL("database/seed.sql", root), "utf8");

// Reads the values of one INSERT block: ('a', 1, NULL), (...), ...;
function parseRows(body) {
  const rows = [];
  let i = 0;
  while (i < body.length) {
    if (body[i] !== "(") {
      i++;
      continue;
    }
    i++;
    const row = [];
    let token = "";
    let inString = false;
    let wasString = false;
    for (; i < body.length; i++) {
      const c = body[i];
      if (inString) {
        if (c === "'" && body[i + 1] === "'") {
          token += "'";
          i++;
        } else if (c === "'") inString = false;
        else token += c;
      } else if (c === "'") {
        inString = true;
        wasString = true;
        token = "";
      } else if (c === "," || c === ")") {
        const value = token.trim();
        row.push(
          wasString
            ? token
            : value.toUpperCase() === "NULL"
              ? null
              : Number.isNaN(Number(value))
                ? value
                : Number(value),
        );
        token = "";
        wasString = false;
        if (c === ")") break;
      } else token += c;
    }
    rows.push(row);
    i++;
  }
  return rows;
}

function table(name) {
  const re = new RegExp(`INSERT INTO ${name} \\(([^)]*)\\) VALUES([\\s\\S]*?);\\n`, "g");
  const out = [];
  for (const m of sql.matchAll(re)) {
    const cols = m[1].split(",").map((c) => c.trim());
    for (const row of parseRows(m[2]))
      out.push(Object.fromEntries(cols.map((c, k) => [c, row[k]])));
  }
  return out;
}

const categories = table("categories").map(({ id, name }) => ({ id, name }));
const names = new Map(categories.map((c) => [c.id, c.name]));
const images = table("product_images");

const products = table("products")
  .filter((p) => p.status === "ACTIVE")
  .map((p) => {
    const own = images
      .filter((img) => img.product_id === p.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    const primary =
      own.find((img) => img.is_primary === "true" || img.is_primary === true) ?? own[0];
    return {
      id: p.id,
      categoryId: p.category_id,
      categoryName: names.get(p.category_id) ?? "",
      title: p.name,
      description: p.description,
      sku: p.sku,
      basePrice: Number(p.base_price),
      taxRate: Number(p.tax_rate),
      stock: Number(p.stock),
      imgURL: primary?.url ?? null,
      images: own.map((img) => img.url),
    };
  });

const target = fileURLToPath(new URL("shop/src/demo/demo-data.json", root));
writeFileSync(target, JSON.stringify({ categories, products }, null, 2) + "\n");
console.log(`categorías: ${categories.length}, productos activos: ${products.length}`);
