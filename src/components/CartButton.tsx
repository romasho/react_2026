import { selectCartTotalQuantity } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';
import { cartDialogId } from './cartDialog';

interface CartButtonProps {
  onClick: () => void;
}

export function CartButton({ onClick }: CartButtonProps) {
  const quantity = useAppSelector(selectCartTotalQuantity);
  return (
    <button
      type="button"
      className="cart-button"
      aria-haspopup="dialog"
      onClick={onClick}
      {...{ commandfor: cartDialogId, command: 'show-modal' }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <path d="M5 7h14l2 14H3L5 7ZM9 10V6a3 3 0 0 1 6 0v4" />
      </svg>
      Cart <span>{quantity}</span>
    </button>
  );
}
