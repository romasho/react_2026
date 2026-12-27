import { selectAvailableCartQuantity, selectCartTotalPrice } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';

export function CartSummary() {
  const quantity = useAppSelector(selectAvailableCartQuantity);
  const total = useAppSelector(selectCartTotalPrice);

  return (
    <section aria-label="Cart summary">
      <p>Available items: {quantity}</p>
      <p>Total: ${total.toFixed(2)}</p>
    </section>
  );
}
