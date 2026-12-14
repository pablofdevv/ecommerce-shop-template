import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { NumberField } from "../../components/arc/number-field/number-field";
import { announceAdded } from "../../lib/addedToast";
import { getAddToCartError, itemAdded, type CartItem } from "./cartSlice";

type Props = { product: Omit<CartItem, "quantity"> };

const quantitySchema = z.object({
  quantity: z.number({ error: "La cantidad mínima es 1" }).int().min(1, "La cantidad mínima es 1"),
});

type QuantityForm = z.infer<typeof quantitySchema>;

export function AddToCartButton({ product }: Props) {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const {
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors },
  } = useForm<QuantityForm>({
    resolver: zodResolver(quantitySchema),
    defaultValues: { quantity: 1 },
  });
  const quantity = useWatch({ control, name: "quantity" });
  const isOverStock = getAddToCartError(items, { ...product, quantity: quantity || 1 }) !== null;

  function onSubmit({ quantity }: QuantityForm) {
    const newItem = { ...product, quantity };
    const message = getAddToCartError(items, newItem);
    if (message !== null) {
      setError("quantity", { type: "stock", message });
      return;
    }
    dispatch(itemAdded(newItem));
    announceAdded(product.productName);
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <NumberField
        label="Cantidad"
        size="lg"
        value={quantity || 1}
        onValueChange={(value) => setValue("quantity", value)}
        min={1}
        max={product.stock}
        limitHint={false}
      />
      <button type="submit" aria-disabled={isOverStock}>
        Añadir al carrito
      </button>
      {errors.quantity && <p role="alert">{errors.quantity.message}</p>}
    </form>
  );
}
