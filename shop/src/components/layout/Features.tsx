import { Icon } from "../Icon";
import {
  TrophyIcon,
  Shield01Icon,
  ShippingTruck01Icon,
  CustomerSupportIcon,
} from "@hugeicons/core-free-icons";
import styles from "./Features.module.css";

const features = [
  { icon: TrophyIcon, title: "Alta calidad", text: "Materiales de primera" },
  { icon: Shield01Icon, title: "Garantía", text: "Más de 2 años" },
  { icon: ShippingTruck01Icon, title: "Envío gratis", text: "Pedidos de más de 150 €" },
  { icon: CustomerSupportIcon, title: "Soporte 24/7", text: "Atención dedicada" },
];

export function Features() {
  return (
    <section className={styles.features} aria-label="Ventajas">
      {features.map((feature) => (
        <div key={feature.title} className={styles.feature}>
          <Icon icon={feature.icon} size={40} strokeWidth={1.25} />
          <div>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
