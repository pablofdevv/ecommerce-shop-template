import styles from "./ContactPage.module.css";

// The map of Google Maps for that address, ready to embed (no API key needed)
const MAP_URL = "https://www.google.com/maps?q=Puerta+del+Sol+Madrid&output=embed";

export function ContactPage() {
  return (
    <section className={styles.page}>
      <h1>Contacto</h1>

      <address className={styles.address}>
        <strong>Ecommerce Shop, S.L.</strong>
        <span>Calle Ejemplo 1</span>
        <span>28001 Madrid</span>
      </address>

      <iframe
        className={styles.map}
        title="Mapa de la tienda"
        src={MAP_URL}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}
