import { Link } from "react-router";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Card } from "../../components/arc/card/card";
import { announceAdded } from "../../lib/addedToast";
import { getAddToCartError, itemAdded, toCartItem } from "../cart/cartSlice";
import type { Product } from "./product";
import styles from "./ProductCard.module.css";

type ProductCardProps = {
  product: Product;
  price: string;
};

export function ProductCard({ product, price }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const { id, imgURL, title, description, stock } = product;
  const isSoldOut = stock === 0;
  const cartItem = toCartItem(product, 1, stock);
  const cannotAdd = isSoldOut || getAddToCartError(cartItems, cartItem) !== null;
  // Only say something about stock when it matters
  const status = isSoldOut ? "Agotado" : stock <= 5 ? `Quedan ${stock}` : undefined;

  return (
    <Card
      title={title}
      headingLevel="h2"
      description={description}
      media={
        imgURL ? (
          <img className={styles.image} src={imgURL} alt={title} />
        ) : (
          <div className={styles.imageEmpty}>No existe imagen</div>
        )
      }
      meta={
        <>
          {price} <span className={styles.vat}>IVA incl.</span>
        </>
      }
      status={status}
      action={
        <button
          type="button"
          className={styles.add}
          disabled={cannotAdd}
          onClick={() => {
            dispatch(itemAdded(cartItem));
            announceAdded(title);
          }}
        >
          Añadir
        </button>
      }
      details={
        <Link to={`/products/${id}`} className={styles.more}>
          Ver producto
        </Link>
      }
    />
  );
}
