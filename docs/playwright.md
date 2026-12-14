# End-to-end tests with Playwright

**English** · [Español](#tests-end-to-end-con-playwright)

## What is Playwright?

A tool that **opens a real browser** and does what a person would do: it visits the site, types into fields, presses buttons and checks what shows up on screen.

```ts
test("Wrong credentials", async ({ page }) => {
  await page.goto("/login");                                  // open the page
  await page.getByLabel("Email").fill("luis@ecommerce-shop.example");   // type
  await page.getByLabel("Contraseña", { exact: true }).fill("otra");
  await page.getByRole("button", { name: "Entrar" }).click(); // press
  await expect(page.getByRole("alert")).toHaveText("Credenciales no válidas"); // check
});
```

## What is an end-to-end (e2e) test?

A test that exercises the application **from one end to the other**: web + API + database, all running together.

| Test | What it checks | Example |
|---|---|---|
| Unit | One isolated piece | Does the reducer add up the cart correctly? |
| End-to-end | Everything together, like a user | Does Ana sign in, fill in her address and see "Address saved"? |

## Why is it so popular with AI?

- **AI writes a lot of code very fast.** You need something that quickly confirms the app still works.
- **Card scenarios turn almost as-is into tests.** *Given / When / Then* becomes `goto`, `fill`, `click` and `expect`, so it is easy to check that the test says the same as the card.
- **It catches what unit tests miss:** a piece can work alone and break once joined to the others.
- **AI can also use it to review its own work:** it opens the browser, tries the screen and sees whether it works.

## How it is set up here

- **`e2e/` folder** at the root. With `npm test`, Playwright starts the API, the shop and the backoffice and runs the tests against the seed data.
- **One test per scenario** of the implemented features: login, catalogue, empty cart, delivery address and order detail.
- **`test.fixme`**: scenarios that do not work yet. They are skipped. When the feature exists, change `test.fixme` to `test`.
- **`e2e` job in CI**: it runs on every PR and **blocks**: it is part of `ci-ok`, so a PR with a failing e2e test cannot be merged.

## Good to know

- **The limit of 5 sign-ins per minute.** The tests sign in many times, so each test pretends to be a different computer (`X-Forwarded-For` header in `tests/fixtures.ts`). This only works locally; it cannot be faked on Render.
- **The tests depend on the seed.** If your database has changed a lot, start from scratch: `docker compose down -v && docker compose up -d`.

## How to run it

```bash
docker compose up -d        # at the root
cd e2e
npm install
npm run install:browser     # first time only
npm test                    # or npm run test:ui to watch it in the browser
```

Docs: https://playwright.dev/docs/intro

---

[English](#end-to-end-tests-with-playwright) · **Español**

# Tests end-to-end con Playwright

## ¿Qué es Playwright?

Es una herramienta que **abre un navegador de verdad** y hace lo mismo que haría una persona: entra en la web, escribe en los campos, pulsa botones y comprueba lo que sale en pantalla.

```ts
test("Credenciales incorrectas", async ({ page }) => {
  await page.goto("/login");                                 // abre la página
  await page.getByLabel("Email").fill("luis@ecommerce-shop.example");   // escribe
  await page.getByLabel("Contraseña", { exact: true }).fill("otra");
  await page.getByRole("button", { name: "Entrar" }).click(); // pulsa
  await expect(page.getByRole("alert")).toHaveText("Credenciales no válidas"); // comprueba
});
```

## ¿Qué es un test end-to-end (e2e)?

Un test que prueba la aplicación **de punta a punta**: web + API + base de datos, todo junto y arrancado.

| Test | Qué prueba | Ejemplo |
|---|---|---|
| Unitario | Una pieza suelta | ¿El reducer suma bien el carrito? |
| End-to-end | Todo junto, como un usuario | ¿Ana entra, rellena la dirección y le sale «Dirección guardada»? |

## ¿Por qué se usa tanto ahora con la IA?

- **La IA escribe mucho código muy rápido.** Hace falta algo que compruebe rápido que la aplicación sigue funcionando.
- **Los escenarios de la tarjeta se convierten casi tal cual en tests.** El *Dado / Cuando / Entonces* pasa a ser `goto`, `fill`, `click` y `expect`. Es fácil comprobar que el test dice lo mismo que la tarjeta.
- **Detecta lo que los unitarios no ven:** una pieza puede funcionar sola y romperse al unirla con las demás.
- **La IA también lo usa para revisar su propio trabajo:** abre el navegador, prueba la pantalla y ve si funciona.

Ejemplo real de hoy: al juntar en `main` la paginación del catálogo, los tests e2e fallaron porque la «Silla Nora» ya no salía en la primera página. **El test avisó antes que ninguna persona.**

## Qué hace la PR #68

- **Carpeta nueva `e2e/`** en la raíz. Con `npm test`, Playwright arranca la API, la tienda y el backoffice y pasa los tests contra los datos del seed.
- **Un test por escenario** de las funcionalidades ya hechas: login, catálogo, carrito vacío, dirección de entrega y detalle de pedido (17 tests).
- **`test.fixme`**: son escenarios que aún no funcionan (por ejemplo, añadir al carrito necesita ). No se ejecutan. Cuando implementéis esa funcionalidad, cambia `test.fixme` por `test`.
- **Job `e2e` en el CI**: se ejecuta en cada PR y **bloquea**: está dentro de `ci-ok`, así que una PR con un test e2e en rojo no se puede fusionar.

## Algo especial

- **El límite de 5 inicios de sesión por minuto.** Los tests inician sesión muchas veces, así que cada test se hace pasar por un ordenador distinto (cabecera `X-Forwarded-For` en `tests/fixtures.ts`). Esto solo funciona en local; en Render no se puede engañar así.
- **Los tests dependen del seed.** Si vuestra base de datos ha cambiado mucho, empezad de cero: `docker compose down -v && docker compose up -d`.

## Cómo ejecutarlo

```bash
docker compose up -d        # en la raíz
cd e2e
npm install
npm run install:browser     # solo la primera vez
npm test                    # o npm run test:ui para verlo en el navegador
```

Documentación: https://playwright.dev/docs/intro
