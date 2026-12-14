# CI/CD of Ecommerce Shop

**English** · [Español](#cicd-de-ecommerce-shop)

How code gets from a branch to production, what each step checks and where each service is configured.

## 1. The whole cycle

1. **CI**: every PR runs the checks (lint, tests, Trivy, Sonar, Gitleaks, size). Without all of them green it cannot be merged.
2. **Staging**: when something lands in `main` and its CI is green, it deploys by itself. Staging always mirrors `main`.
3. **Production**: someone with permission presses a button and types the version. The tag and the Release are created, the image is published to Docker Hub with that number and deployed (after approval in the `production` environment).

```mermaid
flowchart LR
  A[feature/name branch] -->|PR| B[CI: lint, tests, Trivy,<br/>Sonar, Gitleaks, size]
  B -->|approved and merged| C[main]
  C -->|CI of main green| D[staging.yml<br/>image sha-commit<br/>Render + Netlify staging<br/>OWASP ZAP]
  C -->|button: version 0.2.0| E[release.yml<br/>tag v0.2.0 + Release<br/>image ecommerce-shop-api:0.2.0<br/>Render + Netlify prod]
  E -.something goes wrong.-> F[deploy.yml<br/>button: previous version]
```

### Why does staging not use versions?

Staging uses the commit (`staging-abc1234`) and production uses versions (`0.2.0`).

- If staging used the `package.json` version, every PR would have to bump it and all PRs would clash on the same line.
- A version is a product decision ("this can be shown now"), so whoever presses the button decides it.
- With the commit you know exactly what is on staging: the web footer shows it (`Web staging-abc1234 · API staging-abc1234`).

Versions follow `MAJOR.MINOR.PATCH`. The first was `0.1.0` (the skeleton); `1.0.0` is for when the MVP is finished.

### How does production know what to deploy?

**Actions → release → Run workflow** with the version (for example `0.2.0`). The workflow:

1. Checks the version is valid and does not exist.
2. Creates the tag `v0.2.0` on what is in `main` (the same as staging) and the GitHub Release. Notes come from the **PR titles**, so write them well.
3. Builds the image from that tag and pushes it to Docker Hub as `ecommerce-shop-api:0.2.0` and `latest`.
4. Waits for approval of the `production` environment.
5. Asks Render to deploy `ecommerce-shop-api:0.2.0` and waits for `/api/v1/health` to answer with that version.
6. Builds the shop and the backoffice from the tag and uploads them to Netlify production.

**Rollback:** **Actions → deploy → Run workflow**, `production` environment and an earlier version (`0.1.0`). It redeploys that image and the webs are rebuilt from their tag.

Netlify does not deploy Docker images, only static files. That is why the API ships as an image (Render) and the webs are built and uploaded with `netlify deploy` from GitHub Actions.

## 2. What is in the repo

| File | What it does |
|---|---|
| `.github/workflows/ci.yml` | PR checks. Only the folders the PR changes (`api`, `shop`, `backoffice`, `database`); `pr-size` and `secrets` always run. `ci-ok` summarises everything. It also runs on `main` and is never cancelled |
| `.github/workflows/staging.yml` | When the CI of `main` is green: `sha-<commit>` image, staging deploy and OWASP ZAP |
| `.github/workflows/release.yml` | Button: version to production |
| `.github/workflows/deploy.yml` | Used by staging and release. Also the rollback button |
| `.github/workflows/pages.yml` | Publishes the live demo on GitHub Pages on every push to `main` that touches the shop |
| `.github/workflows/pr-preview.yml` | Builds the demo on every PR and checks the demo catalogue is in sync |
| `.github/workflows/gitleaks.yml` | Secret scan on every push, PR and weekly |
| `.github/dependabot.yml` | Weekly PRs to update dependencies |
| `.github/pull_request_template.md` | PR description template |
| `sonar-project.properties` | One Sonar project for the whole monorepo |

## 3. The gates: what stops a PR from merging

The `main` ruleset requires:

- **A PR with 1 approval** and the branch up to date with `main`.
- **`ci-ok`**: summarises CI. Green if everything that had to pass passed (skipped jobs do not block). It includes lint, tests and `npm audit` per changed folder, the e2e tests (Playwright), PR size (max 1000 lines without `package-lock.json` or tests; the `big-pr` label skips it), Gitleaks, Trivy and **SonarQube Cloud**.
- Only *squash merge* and no *force push*.

After merging, OWASP ZAP attacks staging in a basic way (warns only) and Dependabot proposes updates every week.

### SonarQube Cloud

- Public project on the OSS plan: anyone can see the analysis without an account.
- Rule profile *Sonar way comprehensive*.
- Quality gate **Ecommerce Shop** (on the PR's new code): coverage ≥ 50 %, duplication ≤ 3 %, A ratings for reliability, security and maintainability, and every *security hotspot* reviewed.
- Sonar leaves a comment on every PR with the result.

## 4. Where each service is configured

| Service | Staging | Production |
|---|---|---|
| Database (Supabase) | `ecommerce-shop-staging` | `ecommerce-shop-prod` |
| API (Render, Docker Hub image `ecommerce-shop-api`) | `ecommerce-shop-api-staging` | `ecommerce-shop-api-prod` |
| Shop (Netlify) | `ecommerce-shop-web-staging` | `ecommerce-shop-web-prod` |
| Backoffice (Netlify) | `ecommerce-shop-backoffice-staging` | `ecommerce-shop-backoffice-prod` |
| GitHub environment | `staging` | `production` (asks for approval) |

API variables on Render: `DATABASE_URL`, `DATABASE_CA` (the Supabase certificate), `JWT_SECRET` (different per environment), `CORS_ORIGIN` (the two Netlify URLs of the environment, comma-separated), `SHIPPING_COST`, `MAIL_PROVIDER` (`brevo`), `BREVO_API_KEY`, `MAIL_FROM` and `SHOP_URL`. Locally, the ones in `api/.env.example` are used.

GitHub secrets and variables:

| Name | Type | Where | What for |
|---|---|---|---|
| `DOCKERHUB_USERNAME` | Variable | Repository | Docker Hub user (without it, staging is skipped) |
| `DOCKERHUB_TOKEN` | Secret | Repository | Push the image |
| `NETLIFY_AUTH_TOKEN` | Secret | Repository | Upload the webs |
| `SONAR_TOKEN` | Secret | Repository | Sonar analysis |
| `SONAR_ENABLED` | Variable | Repository | `true` turns the Sonar job on |
| `RENDER_DEPLOY_HOOK` | Secret | Environment | Tell Render to deploy |
| `API_URL`, `SHOP_URL`, `BACKOFFICE_URL` | Variable | Environment | URLs of that environment |
| `SHOP_NETLIFY_SITE_ID`, `BACKOFFICE_NETLIFY_SITE_ID` | Variable | Environment | Which Netlify site each web goes to |

A secret used by a job without `environment:` must be in the **repository**, not in an environment, or the job will not see it.

### Details that were hard to find

- Supabase: connect through the **Session pooler** (Render has no IPv6). The URL goes **without** `sslmode`, and the Supabase certificate (*Database Settings → SSL Configuration*) goes in `DATABASE_CA`, so the API verifies it talks to the real database. If the URL carries `sslmode`, `pg` obeys the URL and ignores the certificate; with `?sslmode=no-verify` nothing is verified.
- Render Free: 750 hours a month for the whole workspace, and services sleep after 15 minutes without visits (the first access takes a minute). Anything that calls them often (a monitor, for example) keeps them awake and burns the hours.
- Render Free does not allow sending mail over SMTP: mail goes through Brevo's HTTP API.

To run the project locally, see the [README](../README.md).

---

[English](#cicd-of-ecommerce-shop) · **Español**

# CI/CD de Ecommerce Shop

Cómo llega el código de una rama a producción, qué comprueba cada paso y dónde está configurado cada servicio.

## 1. El ciclo completo

```mermaid
flowchart LR
  A[Rama feature/nombre] -->|PR| B[CI: lint, tests, Trivy,<br/>Sonar, Gitleaks, tamaño]
  B -->|aprobada y fusionada| C[main]
  C -->|CI de main en verde| D[staging.yml<br/>imagen sha-commit<br/>Render + Netlify staging<br/>OWASP ZAP]
  C -->|botón: versión 0.2.0| E[release.yml<br/>tag v0.2.0 + Release<br/>imagen ecommerce-shop-api:0.2.0<br/>Render + Netlify prod]
  E -.algo va mal.-> F[deploy.yml<br/>botón: versión anterior]
```

En tres frases:

1. **CI**: cada PR pasa los checks. Sin todos en verde, no se puede fusionar.
2. **Staging**: cuando algo entra en `main` y su CI sale en verde, se despliega solo. Staging es siempre el reflejo de `main`.
3. **Producción**: alguien con permiso pulsa un botón y escribe la versión. Se crea el tag y la Release, se publica la imagen en Docker Hub con ese número y se despliega (después de aprobarlo en el entorno `production`).

### ¿Por qué staging no usa versiones?

Staging usa el commit (`staging-abc1234`) y producción usa versiones (`0.2.0`).

- Si staging usara la versión de `package.json`, cada PR tendría que subirla y todas las PRs chocarían en la misma línea.
- La versión es una decisión de producto ("esto ya se puede enseñar"), así que la decide quien pulsa el botón.
- Con el commit se sabe exactamente qué hay en staging: el pie de la web lo enseña (`Web staging-abc1234 · API staging-abc1234`).

Las versiones siguen `MAJOR.MINOR.PATCH`. La primera fue la `0.1.0` (el esqueleto); la `1.0.0` queda para cuando el MVP esté terminado.

### ¿Cómo sabe producción qué desplegar?

**Actions → release → Run workflow** con la versión (por ejemplo `0.2.0`). El workflow:

1. Comprueba que la versión es válida y no existe.
2. Crea el tag `v0.2.0` sobre lo que hay en `main` (lo mismo que ya está en staging) y la GitHub Release. Las notas salen de los **títulos de las PRs**: por eso importa escribirlos bien.
3. Construye la imagen desde ese tag y la sube a Docker Hub como `ecommerce-shop-api:0.2.0` y `latest`.
4. Espera la aprobación del entorno `production`.
5. Pide a Render que despliegue `ecommerce-shop-api:0.2.0` y espera a que `/api/v1/health` responda con esa versión.
6. Construye la tienda y el backoffice desde el tag y los sube a Netlify producción.

**Rollback:** **Actions → deploy → Run workflow**, entorno `production` y una versión anterior (`0.1.0`). Vuelve a desplegar esa imagen, y las webs se reconstruyen desde su tag.

Netlify no despliega imágenes Docker, solo ficheros estáticos. Por eso la API va en imagen (Render) y las webs se construyen y se suben con `netlify deploy` desde GitHub Actions.

## 2. Qué hay en el repo

| Fichero | Qué hace |
|---|---|
| `.github/workflows/ci.yml` | Checks de la PR. Solo revisa las carpetas que cambia la PR (`api`, `shop`, `backoffice`, `database`); `pr-size` y `secrets` van siempre. Al final, `ci-ok` resume todo. En `main` también corre, y nunca se cancela |
| `.github/workflows/staging.yml` | Cuando el CI de `main` sale en verde: imagen `sha-<commit>`, despliegue en staging y OWASP ZAP |
| `.github/workflows/release.yml` | Botón: versión a producción |
| `.github/workflows/deploy.yml` | Lo usan staging y release. También es el botón de rollback |
| `.github/dependabot.yml` | PRs semanales para actualizar dependencias |
| `.github/pull_request_template.md` | Plantilla de la descripción de la PR |
| `sonar-project.properties` | Un proyecto de Sonar para todo el monorepo |

## 3. Los gates: qué impide fusionar una PR

El ruleset de `main` exige:

- **PR con 1 aprobación**  y la rama al día con `main`.
- **`ci-ok`**: resume el CI. Sale en verde si todo lo que tenía que pasar ha pasado (lo que se salta no bloquea). Incluye:
  - lint, tests y `npm audit` de cada carpeta que cambia;
  - los tests end-to-end (job `e2e`, Playwright);
  - tamaño de la PR (máximo 1000 líneas sin contar `package-lock.json` ni los tests; la etiqueta `big-pr` lo salta);
  - Gitleaks (secretos subidos por error) y Trivy (vulnerabilidades de la imagen Docker);
  - **SonarQube Cloud**: si la quality gate falla, el job `sonar` sale en rojo y `ci-ok` también.
- Solo *squash merge* y sin *force push*.

Después de fusionar, OWASP ZAP ataca staging de forma básica (solo avisa, no bloquea) y Dependabot propone actualizaciones cada semana.

### SonarQube Cloud

- Proyecto público en el plan OSS: cualquiera puede ver el análisis sin cuenta.
- Perfil de reglas *Sonar way comprehensive*.
- Quality gate **Ecommerce Shop** (sobre el código nuevo de la PR): cobertura ≥ 50 %, duplicados ≤ 3 %, ratings A de fiabilidad, seguridad y mantenibilidad, y todos los *security hotspots* revisados.
- Sonar deja un comentario en cada PR con el resultado.


## 4. Dónde está configurado cada servicio

| Servicio | Staging | Producción |
|---|---|---|
| Base de datos (Supabase) | `ecommerce-shop-staging` | `ecommerce-shop-prod` |
| API (Render, imagen de Docker Hub `ecommerce-shop-api`) | `ecommerce-shop-api-staging` | `ecommerce-shop-api-prod` |
| Tienda (Netlify) | `ecommerce-shop-web-staging` | `ecommerce-shop-web-prod` |
| Backoffice (Netlify) | `ecommerce-shop-backoffice-staging` | `ecommerce-shop-backoffice-prod` |
| Entorno de GitHub | `staging` | `production` (pide aprobación) |

Variables de la API en Render: `DATABASE_URL`, `DATABASE_CA` (el certificado de Supabase), `JWT_SECRET` (distinto en cada entorno), `CORS_ORIGIN` (las dos URLs de Netlify del entorno, separadas por comas), `SHIPPING_COST`, `MAIL_PROVIDER` (`brevo`), `BREVO_API_KEY`, `MAIL_FROM` y `SHOP_URL`. En local se usan las de `api/.env.example`.

Secretos y variables de GitHub:

| Nombre | Tipo | Dónde | Para qué |
|---|---|---|---|
| `DOCKERHUB_USERNAME` | Variable | Repositorio | Usuario de Docker Hub (sin ella, staging se salta) |
| `DOCKERHUB_TOKEN` | Secreto | Repositorio | Subir la imagen |
| `NETLIFY_AUTH_TOKEN` | Secreto | Repositorio | Subir las webs |
| `SONAR_TOKEN` | Secreto | Repositorio | Análisis de Sonar |
| `SONAR_ENABLED` | Variable | Repositorio | `true` activa el job de Sonar |
| `RENDER_DEPLOY_HOOK` | Secreto | Entorno | Ordenar a Render que despliegue |
| `API_URL`, `SHOP_URL`, `BACKOFFICE_URL` | Variable | Entorno | URLs de ese entorno |
| `SHOP_NETLIFY_SITE_ID`, `BACKOFFICE_NETLIFY_SITE_ID` | Variable | Entorno | A qué site de Netlify se sube cada web |

Un secreto que usa un job sin `environment:` tiene que estar en el **repositorio**, no en un entorno: si no, el job no lo ve.

### Detalles que costaron encontrar

- Supabase: conexión por **Session pooler** (Render no sale por IPv6). La URL va **sin** `sslmode` y el certificado de Supabase (*Database Settings → SSL Configuration*) va en `DATABASE_CA`: así la API comprueba que habla con la base de datos de verdad. Si la URL lleva `sslmode`, `pg` hace caso a la URL e ignora el certificado; con `?sslmode=no-verify` no se comprueba nada.
- Render Free: 750 horas al mes para todo el workspace y los servicios se duermen tras 15 minutos sin visitas (el primer acceso tarda un minuto). Cualquier cosa que los llame cada poco (por ejemplo, un monitor) los mantiene despiertos y gasta las horas.
- Render Free no deja enviar correo por SMTP: los correos van por la API HTTP de Brevo.

Para arrancar el proyecto en local, mira el [README](../README.md).
