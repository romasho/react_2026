import { removeItem } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';

interface UnavailableCartItemProps {
  productId: number;
  quantity: number;
}

export function UnavailableCartItem({ productId, quantity }: UnavailableCartItemProps) {
  const dispatch = useAppDispatch();

  return (
    <li>
      <p>
        Product #{productId} × {quantity} — Unavailable
      </p>
      <button
        type="button"
        aria-label={`Remove product #${productId}`}
        onClick={() => dispatch(removeItem(productId))}
      >
        Remove
      </button>
    </li>
  );
}
