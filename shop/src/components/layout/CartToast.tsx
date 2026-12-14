import Toast from "../arc/toast/toast";
import { dismissAdded, useAdded } from "../../lib/addedToast";

// The notice that appears when a product goes into the cart
export function CartToast() {
  const added = useAdded();
  return (
    <Toast
      key={added?.id ?? 0}
      open={added !== null}
      onOpenChange={(open) => {
        if (!open) dismissAdded();
      }}
      title="Añadido al carrito"
      description={added?.name}
      duration={3000}
    />
  );
}
