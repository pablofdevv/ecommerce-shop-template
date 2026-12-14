# Ecommerce Shop

Plantilla de tienda online completa: tienda en React, panel de administración, API en NestJS y base de datos PostgreSQL. Los productos de ejemplo son muebles y se pueden cambiar.

| Carpeta | Qué es |
|---|---|
| [`api/`](api) | API en NestJS + PostgreSQL |
| [`shop/`](shop) | Tienda (React) |
| [`backoffice/`](backoffice) | Panel de administración (React) |
| [`packages/ui/`](packages/ui) | Librería de componentes propia (`@ecommerce-shop/ui`), compartida por la tienda y el backoffice |
| [`database/`](database) | Tablas y datos de prueba (SQL) |
| [`e2e/`](e2e) | Tests end-to-end con Playwright |
| [`docs/`](docs) | Diagrama de clases, guía de CI/CD y tests e2e |

## Arrancar en local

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

## Flujo de trabajo

1. Crea una rama desde `main`: `git switch -c feature/nombre-corto`.
2. Programa dentro de la carpeta que corresponda.
3. Antes de subir: `npm run format`, `npm run lint` y `npm test` en la carpeta que hayas tocado.
4. Abre una PR pequeña (menos de 1000 líneas sin contar tests) y rellena la plantilla.
5. Espera a que los checks salgan en verde y corrige lo que haga falta.
6. Al fusionar en `main`, el cambio sale en staging.

## Licencia

[MIT](LICENSE)
