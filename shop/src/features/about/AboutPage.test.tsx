import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import { AboutPage } from "./AboutPage";

describe("AboutPage", () => {
  it("Ver la página «Sobre nosotros»", () => {
    // Dado un visitante
    // Cuando abre «Sobre nosotros»
    renderWithProviders(<AboutPage />);

    // Entonces ve el título y la descripción de la plantilla
    expect(screen.getByRole("heading", { name: "Sobre nosotros" })).toBeInTheDocument();
    expect(screen.getByText(/plantilla de tienda online/)).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("aplicaciones")).toBeInTheDocument();
  });
});
