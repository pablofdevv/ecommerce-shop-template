import styles from "./InfoPage.module.css";

// One page for the three help links of the footer: only the title changes
export function InfoPage({ title }: { title: string }) {
  return (
    <section className={styles.page}>
      <h1>{title}</h1>
      <p>
        Ecommerce Shop es una tienda de demostración, un proyecto educativo de código abierto. No es
        una tienda real: no se venden productos ni se cobra dinero.
      </p>
    </section>
  );
}
