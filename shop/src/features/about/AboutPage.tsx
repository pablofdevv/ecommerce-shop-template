import styles from "./AboutPage.module.css";

const facts = [
  { number: "3", label: "aplicaciones" },
  { number: "1", label: "API REST" },
  { number: "100%", label: "TypeScript" },
];

export function AboutPage() {
  return (
    <section className={styles.page}>
      <h1>Sobre nosotros</h1>
      <p className={styles.lead}>
        Ecommerce Shop es una plantilla de tienda online completa: tienda, panel de administración y
        API.
      </p>

      <ul className={styles.facts}>
        {facts.map((fact) => (
          <li key={fact.label}>
            <strong>{fact.number}</strong>
            {fact.label}
          </li>
        ))}
      </ul>

      <p>
        Puedes cambiar los productos, los textos y los colores para usarla como base de tu propia
        tienda. Incluye acceso de usuarios, catálogo, carrito, pago, pedidos y gestión de clientes.
      </p>
      <p>
        Por dentro hay una tienda y un panel de administración en React, una API en NestJS y una
        base de datos PostgreSQL. Cada cambio pasa sus pruebas y se publica solo.
      </p>
      <p className={styles.muted}>
        Es una tienda de demostración: los muebles no existen y no se cobra dinero real.
      </p>
    </section>
  );
}
