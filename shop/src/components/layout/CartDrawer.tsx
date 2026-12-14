import { Link, useNavigate } from "react-router";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { formatEuro, priceWithTax } from "../../lib/money";
import { itemRemoved, quantityChanged, selectCartTotals } from "../../features/cart/cartSlice";
import { Drawer, DrawerContent } from "../arc/drawer/drawer";
import EmptyState from "../arc/empty-state/empty-state";
import { Icon } from "../Icon";
import styles from "./CartDrawer.module.css";

type CartDrawerProps = { open: boolean; onOpenChange: (open: boolean) => void };

// The cart in a side panel: change quantities, remove lines and go to checkout without leaving the page
export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const items = useAppSelector((state) => state.cart.items);
  const totals = useAppSelector(selectCartTotals);

  function go(path: string) {
    onOpenChange(false);
    navigate(path);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        title="Tu carrito"
        description={items.length === 0 ? undefined : "Revisa tus productos antes de pagar."}
      >
        {items.length === 0 ? (
          <EmptyState
            title="Tu carrito está vacío"
            description="Añade algún producto del catálogo para empezar."
            action={
              <button type="button" className={styles.secondary} onClick={() => go("/")}>
                Ver el catálogo
              </button>
            }
          />
        ) : (
          <div className={styles.body}>
            <ul className={styles.list}>
              {items.map((line) => (
                <li key={line.productId} className={styles.line}>
                  {line.imgURL && <img className={styles.image} src={line.imgURL} alt="" />}
                  <div className={styles.info}>
                    <Link to={`/products/${line.productId}`} onClick={() => onOpenChange(false)}>
                      {line.productName}
                    </Link>
                    <span className={styles.price}>
                      {formatEuro(priceWithTax(line.unitPrice, line.taxRate))}
                    </span>
                    <div className={styles.quantity}>
                      <button
                        type="button"
                        aria-label={`Menos ${line.productName}`}
                        disabled={line.quantity <= 1}
                        onClick={() =>
                          dispatch(
                            quantityChanged({
                              productId: line.productId,
                              quantity: line.quantity - 1,
                            }),
                          )
                        }
                      >
                        −
                      </button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Más ${line.productName}`}
                        disabled={line.quantity >= line.stock}
                        onClick={() =>
                          dispatch(
                            quantityChanged({
                              productId: line.productId,
                              quantity: line.quantity + 1,
                            }),
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Quitar ${line.productName}`}
                    onClick={() => dispatch(itemRemoved(line.productId))}
                  >
                    <Icon icon={Delete02Icon} size={18} />
                  </button>
                </li>
              ))}
            </ul>
            <div className={styles.footer}>
              <div className={styles.total}>
                <span>Total (IVA incluido)</span>
                <strong>{formatEuro(totals.total)}</strong>
              </div>
              <button type="button" className={styles.primary} onClick={() => go("/checkout")}>
                Finalizar compra
              </button>
              <button type="button" className={styles.secondary} onClick={() => go("/cart")}>
                Ver carrito
              </button>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
