import { expect, test } from "../fixtures";

// Páginas «Sobre nosotros» y «Contacto»
test.describe("Sobre nosotros y Contacto", () => {
  test("Ir a «Sobre nosotros» desde la cabecera", async ({ page }) => {
    // Dado un visitante en la tienda
    await page.goto("/");

    // Cuando pulsa «Sobre nosotros» en la cabecera
    await page.getByRole("banner").getByRole("link", { name: "Sobre nosotros" }).click();

    // Entonces ve la página con la descripción de la plantilla
    await expect(page.getByRole("heading", { name: "Sobre nosotros" })).toBeVisible();
    await expect(page.getByText(/plantilla de tienda online/)).toBeVisible();
  });

  test("Ir a «Contacto» desde la cabecera", async ({ page }) => {
    // Dado un visitante en la tienda
    await page.goto("/");

    // Cuando pulsa «Contacto» en la cabecera
    await page.getByRole("banner").getByRole("link", { name: "Contacto" }).click();

    // Entonces ve la dirección de la tienda y el mapa
    await expect(page.getByRole("heading", { name: "Contacto" })).toBeVisible();
    await expect(page.getByRole("main").getByText("Calle Ejemplo 1")).toBeVisible();
    await expect(page.getByTitle("Mapa de la tienda")).toBeVisible();
  });
});
