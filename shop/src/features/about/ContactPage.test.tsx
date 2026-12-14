import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import { ContactPage } from "./ContactPage";

describe("ContactPage", () => {
  it("Ver la página «Contacto»", () => {
    // Dado un visitante
    // Cuando abre «Contacto»
    renderWithProviders(<ContactPage />);

    // Entonces ve la dirección de la tienda y el mapa
    expect(screen.getByRole("heading", { name: "Contacto" })).toBeInTheDocument();
    expect(screen.getByText("Calle Ejemplo 1")).toBeInTheDocument();
    expect(screen.getByText("28001 Madrid")).toBeInTheDocument();
    expect(screen.getByTitle("Mapa de la tienda")).toBeInTheDocument();
  });
});
