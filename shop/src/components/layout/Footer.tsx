import { Link } from "react-router";
import { useGetHealthQuery } from "../../app/api";
import styles from "./Footer.module.css";

const columns = [
  {
    title: "Enlaces",
    items: [
      { label: "Inicio", to: "/" },
      { label: "Sobre nosotros", to: "/about" },
      { label: "Contacto", to: "/contact" },
    ],
  },
  {
    title: "Ayuda",
    items: [
      { label: "Formas de pago", to: "/payment-methods" },
      { label: "Devoluciones", to: "/returns" },
      { label: "Política de privacidad", to: "/privacy" },
    ],
  },
];

export function Footer() {
  const { data, isError } = useGetHealthQuery();
  const webVersion = import.meta.env.VITE_APP_VERSION ?? "dev";
  const apiVersion = isError ? "sin conexión" : (data?.version ?? "...");

  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <section>
          <h2 className={styles.brand}>Ecommerce Shop.</h2>
          <p className={styles.muted}>Ecommerce Shop, S.L. Calle Ejemplo 1. 28001 Madrid</p>
        </section>
        {columns.map((column) => (
          <section key={column.title}>
            <h2 className={styles.title}>{column.title}</h2>
            {column.items.map((item) => (
              <Link key={item.label} to={item.to}>
                {item.label}
              </Link>
            ))}
          </section>
        ))}
      </div>
      <p className={styles.bottom}>
        © 2026 Ecommerce Shop. Todos los derechos reservados.
        <small>
          Web {webVersion} · API {apiVersion}
        </small>
      </p>
    </footer>
  );
}
