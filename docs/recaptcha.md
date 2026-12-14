# Invisible reCAPTCHA v2 in the shop, the simple version

**English** · [Español](#recaptcha-v2-invisible-en-la-tienda-versión-sencilla)

There is no checkbox: Google puts a badge at the bottom right. When the user presses "Register", Google checks them in the background and only shows a challenge (the pictures) if it is suspicious.

The Google key must be of type **v2 → Invisible reCAPTCHA badge**. A "checkbox" key will not work.

## 1. `shop/index.html`, inside `<head>`

```html
<script src="https://www.google.com/recaptcha/api.js?render=explicit" defer></script>
```

With `defer` it runs before the React code, so `window.grecaptcha` already exists when the page mounts.

## 2. `RegisterPage.tsx`: prepare the invisible captcha

Keep a ref with the function that receives the token when Google answers, render the widget once inside `grecaptcha.ready()` with `size: "invisible"`, and add an empty `<div id="recaptcha" />` to the JSX (Google draws the badge there).

- `childElementCount === 0` avoids the "already rendered" error that appears in development because StrictMode runs the effect twice.
- `?.` keeps the Vitest tests from failing, since Google does not exist there.

## 3. `RegisterPage.tsx`: request the token on submit

`getRecaptchaToken()` returns a promise that resolves when Google calls the callback (or `""` in tests). `onSubmit` awaits it, sends `{ ...data, recaptchaToken }` and always calls `grecaptcha.reset()` in `finally`, because a token is valid only once. The token is not part of the form (nor of zod or `defaultValues`): it is requested right when submitting.

## 4. `vite-env.d.ts`

TypeScript does not know `window.grecaptcha`, so declare a `Grecaptcha` interface with `ready`, `render`, `execute` and `reset`, and add `grecaptcha?: Grecaptcha` to `Window`.

## 5. The "CAPTCHA not passed" scenario

There is no checkbox to leave unticked. The scenario is: the API receives a token that Google does not accept and answers 400 with "Confirma que no eres un robot". It is tested in the API with a fake `RecaptchaService`.

## The API

`RecaptchaService` does a `fetch` to `https://www.google.com/recaptcha/api/siteverify` with `RECAPTCHA_SECRET` and the token, and checks `success`. No libraries.

## Variables

| Where | Variable |
|---|---|
| `shop/.env` (local) and the GitHub environment (`RECAPTCHA_SITE_KEY`, passed on by `deploy.yml`) | `VITE_RECAPTCHA_SITE_KEY` |
| `api/.env` (local) and Render | `RECAPTCHA_SECRET` |

## Locally

`api/.env.example` and `shop/.env.example` already hold Google's test keys, which always pass (also invisible). Just copy them to `.env`. They carry `# gitleaks:allow` so Gitleaks does not take them for a secret: they are public ([Google FAQ](https://developers.google.com/recaptcha/docs/faq)).

The code samples are in the Spanish section below.

---

[English](#invisible-recaptcha-v2-in-the-shop-the-simple-version) · **Español**

# reCAPTCHA v2 invisible en la tienda, versión sencilla

No hay casilla: Google pone una insignia abajo a la derecha. Al pulsar "Registrarse", Google comprueba al usuario en segundo plano y solo le enseña un reto (las fotos) si sospecha.

La clave de Google tiene que ser de tipo **v2 → Insignia de reCAPTCHA invisible**. Una clave de "casilla" no sirve.

## 1. `shop/index.html`, dentro del `<head>`

```html
<script src="https://www.google.com/recaptcha/api.js?render=explicit" defer></script>
```

Con `defer` se ejecuta antes que el código de React, así que `window.grecaptcha` ya existe cuando se monta la página.

## 2. `RegisterPage.tsx`: preparar el captcha invisible

```tsx
// Guarda la función que recibe el token cuando Google responde
const resolveTokenRef = useRef<(token: string) => void>(() => {});

useEffect(() => {
  window.grecaptcha?.ready(() => {
    const box = document.getElementById("recaptcha");
    if (box && box.childElementCount === 0) {
      window.grecaptcha?.render(box, {
        sitekey: import.meta.env.VITE_RECAPTCHA_SITE_KEY,
        size: "invisible",
        callback: (token) => resolveTokenRef.current(token),
      });
    }
  });
}, []);

// en el JSX (no se ve: Google pone la insignia)
<div id="recaptcha" />
```

- `childElementCount === 0`: evita el error "already rendered", que sale en desarrollo porque StrictMode ejecuta el efecto dos veces.
- `?.`: en los tests de Vitest no existe Google y así no fallan.

## 3. `RegisterPage.tsx`: pedir el token al enviar

```tsx
// Pide el token a Google y espera a que llegue
function getRecaptchaToken(): Promise<string> {
  if (!window.grecaptcha) return Promise.resolve(""); // en los tests
  return new Promise((resolve) => {
    resolveTokenRef.current = resolve;
    window.grecaptcha?.execute();
  });
}

const onSubmit = async (data: RegisterFormData) => {
  const recaptchaToken = await getRecaptchaToken();
  try {
    await registerUser({ ...data, recaptchaToken }).unwrap();
    setDone(true);
  } catch (err: unknown) {
    setError("root", { message: getRegisterErrorMessage(err) });
  } finally {
    window.grecaptcha?.reset(); // el token solo vale una vez
  }
};
```

El token no va en el formulario (ni en zod ni en `defaultValues`): se pide justo al enviar.

## 4. `vite-env.d.ts`

TypeScript no conoce `window.grecaptcha`: hay que declararlo.

```ts
interface Grecaptcha {
  ready(callback: () => void): void;
  render(
    container: HTMLElement,
    params: { sitekey: string; size?: "invisible"; callback?: (token: string) => void },
  ): number;
  execute(widgetId?: number): void;
  reset(widgetId?: number): void;
}

interface Window {
  grecaptcha?: Grecaptcha;
}
```

## 5. El escenario "Sin pasar el CAPTCHA"

No hay casilla que dejar sin marcar. El escenario es: la API recibe un token que Google no da por bueno y responde 400 con "Confirma que no eres un robot". Se prueba en la API con un `RecaptchaService` falso.

## La API

`RecaptchaService` hace un `fetch` a `https://www.google.com/recaptcha/api/siteverify` con `RECAPTCHA_SECRET` y el token, y mira `success`. Sin librerías.

## Variables

| Dónde | Variable |
|---|---|
| `shop/.env` (local) y entorno de GitHub (`RECAPTCHA_SITE_KEY`, la pasa `deploy.yml`) | `VITE_RECAPTCHA_SITE_KEY` |
| `api/.env` (local) y Render | `RECAPTCHA_SECRET` |

## En local

`api/.env.example` y `shop/.env.example` ya traen las claves de prueba de Google, que siempre aprueban (también en invisible). Basta con copiarlos a `.env`. Llevan `# gitleaks:allow` para que Gitleaks no las tome por un secreto: son públicas ([FAQ de Google](https://developers.google.com/recaptcha/docs/faq)).
