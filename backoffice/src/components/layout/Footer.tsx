import { useGetHealthQuery } from "../../app/api";
import styles from "./Footer.module.css";

// Shows the version of the web and of the API: useful to check a deploy
export function Footer() {
  const { data, isError } = useGetHealthQuery();
  const webVersion = import.meta.env.VITE_APP_VERSION ?? "dev";

  return (
    <footer className={styles.footer}>
      <p>
        <strong>Ecommerce Shop Backoffice</strong> · Plantilla de demostración
      </p>
      <p>
        Web {webVersion} · API {isError ? "sin conexión" : (data?.version ?? "...")}
      </p>
    </footer>
  );
}
