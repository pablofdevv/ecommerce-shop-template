# Ecommerce Shop

**English** · [Español](#español)

Live demo: **https://pablofdevv.github.io/ecommerce-shop-template/**

A complete online shop template: React storefront, admin backoffice, NestJS API and a PostgreSQL database. The sample catalogue is a minimalist tech store with SVG product cards, and it is easy to replace.

| Folder | What it is |
|---|---|
| [`api/`](api) | NestJS API + PostgreSQL |
| [`shop/`](shop) | Storefront: [Astro](https://astro.build) pages with React islands |
| [`backoffice/`](backoffice) | Admin panel (React) |
| [`packages/ui/`](packages/ui) | Own component library (`@ecommerce-shop/ui`), shared by the shop and the backoffice |
| [`database/`](database) | Tables and test data (SQL) |
| [`e2e/`](e2e) | End-to-end tests with Playwright |
| [`docs/`](docs) | Class diagram, CI/CD guide, reCAPTCHA and e2e tests (English and Spanish) |

## Screenshots

| | |
|---|---|
| ![Catalogue](docs/images/01-catalog.png) | ![Product](docs/images/05-product.png) |
| ![Filters](docs/images/03-filters.png) | ![Cart](docs/images/06-cart.png) |

<p>
  <img src="docs/images/m1-catalog.png" alt="Catalogue on mobile" width="240">
  <img src="docs/images/m2-product.png" alt="Product on mobile" width="240">
</p>

## Live demo

The demo on GitHub Pages has no server: the shop runs in *demo mode* (`VITE_DEMO=true`) and answers the public API calls in the browser with the catalogue of [`shop/scripts/gen-tech-catalog.mjs`](shop/scripts/gen-tech-catalog.mjs). Browsing, filtering and the cart work; sign-in, checkout and the backoffice need the real API.

To change the products, edit the `PRODUCTS` list in that script and run:

```bash
cd shop
node scripts/gen-tech-catalog.mjs   # rewrites src/demo/demo-data.json and public/demo/products/*.svg
```

### How the shop is built

Astro builds one HTML page per route and each page mounts its React screen as an island, so there is no client-side router: moving between pages is a normal navigation, and the cart lives in `localStorage`. The addresses with a dynamic part (`/products/:id`, `/categories/:id`, `/my-orders/:id`) are prerendered for the demo catalogue; with a real API they are served by `404.html`, which finds the right page from the address (the Netlify rules are in `shop/public/_redirects`).

## Run it locally

You need Node.js 24 and Docker Desktop.

```bash
docker compose up -d          # PostgreSQL with the test data and Mailpit (fake inbox at http://localhost:8025)

cd api
cp .env.example .env
npm install
npm run start:dev             # http://localhost:3000/docs

cd ../shop                    # in another terminal
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173

cd ../backoffice              # in another terminal
cp .env.example .env
npm install
npm run dev                   # http://localhost:5174
```

The `.env.example` files already hold values that work locally: just copy them. To start over with the test data: `docker compose down -v && docker compose up -d`.

The test users are in [`database/seed.sql`](database/seed.sql). They all use the password `EcommerceShop123`. It is for development only: change it before publishing anything.

## Security

[Gitleaks](https://github.com/gitleaks/gitleaks) scans every push and pull request, and once a week. To block secrets before they are committed, enable the hook once:

```bash
git config core.hooksPath .githooks
```

## Workflow

1. Create a branch from `main`: `git switch -c feature/short-name`.
2. Code inside the folder that applies.
3. Before pushing: `npm run format`, `npm run lint` and `npm test` in the folder you touched.
4. Open a small PR (under 1000 lines, tests not counted) and fill in the template.
5. Wait for the checks to turn green and fix what they report.
6. When merged into `main`, the change goes to staging.

## License

[MIT](LICENSE). A few animated components are adapted from [Cult UI](https://www.cult-ui.com) and [Arc UI](https://uiarc.dev) (MIT): see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

## Español

[English](#ecommerce-shop) · **Español**

Demo en vivo: **https://pablofdevv.github.io/ecommerce-shop-template/**

Plantilla de tienda online completa: tienda en React, panel de administración, API en NestJS y base de datos PostgreSQL. El catálogo de ejemplo es una tienda de tecnología minimalista con fichas de producto en SVG, y se puede cambiar fácilmente.

| Carpeta | Qué es |
|---|---|
| [`api/`](api) | API en NestJS + PostgreSQL |
| [`shop/`](shop) | Tienda: páginas de [Astro](https://astro.build) con islas de React |
| [`backoffice/`](backoffice) | Panel de administración (React) |
| [`packages/ui/`](packages/ui) | Librería de componentes propia (`@ecommerce-shop/ui`), compartida por la tienda y el backoffice |
| [`database/`](database) | Tablas y datos de prueba (SQL) |
| [`e2e/`](e2e) | Tests end-to-end con Playwright |
| [`docs/`](docs) | Diagrama de clases, guía de CI/CD, reCAPTCHA y tests e2e (en inglés y español) |

### Capturas

| | |
|---|---|
| ![Catálogo](docs/images/01-catalog.png) | ![Producto](docs/images/05-product.png) |
| ![Filtros](docs/images/03-filters.png) | ![Carrito](docs/images/06-cart.png) |

<p>
  <img src="docs/images/m1-catalog.png" alt="Catálogo en móvil" width="240">
  <img src="docs/images/m2-product.png" alt="Producto en móvil" width="240">
</p>

### Demo en vivo

La demo de GitHub Pages no tiene servidor: la tienda funciona en *modo demo* (`VITE_DEMO=true`) y responde en el navegador a las llamadas públicas de la API con el catálogo de [`shop/scripts/gen-tech-catalog.mjs`](shop/scripts/gen-tech-catalog.mjs). Se puede navegar, filtrar y usar el carrito; el inicio de sesión, el pago y el backoffice necesitan la API real.

Para cambiar los productos, edita la lista `PRODUCTS` de ese script y ejecuta:

```bash
cd shop
node scripts/gen-tech-catalog.mjs   # reescribe src/demo/demo-data.json y public/demo/products/*.svg
```

#### Cómo está hecha la tienda

Astro genera una página HTML por ruta y cada página monta su pantalla de React como una isla, así que no hay router en el navegador: moverse entre páginas es una navegación normal y el carrito vive en `localStorage`. Las direcciones con una parte dinámica (`/products/:id`, `/categories/:id`, `/my-orders/:id`) se prerrenderizan para el catálogo de demo; con una API real las sirve `404.html`, que encuentra la página a partir de la dirección (las reglas de Netlify están en `shop/public/_redirects`).

### Arrancar en local

Necesitas Node.js 24 y Docker Desktop.

```bash
docker compose up -d          # PostgreSQL con los datos de prueba y Mailpit (buzón falso en http://localhost:8025)

cd api
cp .env.example .env
npm install
npm run start:dev             # http://localhost:3000/docs

cd ../shop                    # en otra terminal
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173

cd ../backoffice              # en otra terminal
cp .env.example .env
npm install
npm run dev                   # http://localhost:5174
```

Los `.env.example` ya traen valores que funcionan en local: basta con copiarlos. Para empezar de cero con los datos de prueba: `docker compose down -v && docker compose up -d`.

Los usuarios de prueba están en [`database/seed.sql`](database/seed.sql). Todos usan la contraseña `EcommerceShop123`. Es solo para desarrollo: cámbiala antes de publicar nada.

### Seguridad

[Gitleaks](https://github.com/gitleaks/gitleaks) revisa cada push y cada pull request, y una vez por semana. Para bloquear secretos antes de hacer el commit, activa el hook una vez:

```bash
git config core.hooksPath .githooks
```

### Flujo de trabajo

1. Crea una rama desde `main`: `git switch -c feature/nombre-corto`.
2. Programa dentro de la carpeta que corresponda.
3. Antes de subir: `npm run format`, `npm run lint` y `npm test` en la carpeta que hayas tocado.
4. Abre una PR pequeña (menos de 1000 líneas sin contar tests) y rellena la plantilla.
5. Espera a que los checks salgan en verde y corrige lo que haga falta.
6. Al fusionar en `main`, el cambio sale en staging.

### Licencia

[MIT](LICENSE). Algunos componentes animados están adaptados de [Cult UI](https://www.cult-ui.com) y [Arc UI](https://uiarc.dev) (MIT): mira [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
