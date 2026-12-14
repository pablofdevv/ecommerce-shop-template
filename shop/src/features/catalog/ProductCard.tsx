import { Link } from "react-router";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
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

  return (
    <article className={styles.card}>
      <Link to={`/products/${id}`} className={styles.frame}>
        {imgURL ? (
          <img className={styles.image} src={imgURL} alt={title} />
        ) : (
          <div className={styles.imageEmpty}>No existe imagen</div>
        )}
      </Link>

      <h2 className={styles.title}>{title}</h2>
      <p className={styles.price}>
        {price} <span className={styles.vat}>IVA incl.</span>
      </p>
      <p className={styles.description}>{description}</p>

      {(isSoldOut || stock <= 5) && (
        <p className={isSoldOut ? styles.soldOut : styles.low}>
          {isSoldOut ? "Agotado" : `Quedan ${stock}`}
        </p>
      )}

      <div className={styles.actions}>
        <Link to={`/products/${id}`} className={styles.primary}>
          Ver producto
        </Link>
        <button
          type="button"
          className={styles.secondary}
          disabled={cannotAdd}
          onClick={() => {
            dispatch(itemAdded(cartItem));
            announceAdded(title);
          }}
        >
          Añadir
        </button>
      </div>
    </article>
  );
}
