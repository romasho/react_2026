import { cartDialogId, supportsDialogCommands } from './cartDialog';
import { CartSummary } from './CartSummary';
import { CartItem } from './CartItem';
import { UnavailableCartItem } from './UnavailableCartItem';
import { selectCartItems, selectUnavailableCartItems } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';

interface CartDrawerProps {
  onClose: () => void;
}

export function CartDrawer({ onClose }: CartDrawerProps) {
  return (
    <dialog
      id={cartDialogId}
      open={!supportsDialogCommands}
      aria-modal="true"
      aria-labelledby="cart-title"
      className="cart-drawer"
      onClose={onClose}
      onKeyDown={(event) => {
        if (!supportsDialogCommands && event.key === 'Escape') onClose();
      }}
    >
      <div className="cart-heading">
        <h2 id="cart-title">Your cart</h2>
        <button
          type="button"
          aria-label="Close cart"
          autoFocus={!supportsDialogCommands}
          onClick={supportsDialogCommands ? undefined : onClose}
          {...{ commandfor: cartDialogId, command: 'close' }}
        >
          ×
        </button>
      </div>
      <CartContents />
    </dialog>
  );
}

function CartContents() {
  const items = useAppSelector(selectCartItems);
  const unavailable = useAppSelector(selectUnavailableCartItems);
  const { isLoading, error } = useAppSelector((state) => state.products);
  const catalogReady = !isLoading && error === null;
  const isEmpty = items.length === 0 && unavailable.length === 0;

  return (
    <>
      {isLoading && <output>Loading products…</output>}
      {error && <p role="alert">{error}</p>}
      {catalogReady && isEmpty && <p>Your cart is empty.</p>}
      {items.length > 0 && (
        <ul>
          {items.map(({ product }) => (
            <CartItem key={product.id} productId={product.id} />
          ))}
        </ul>
      )}
      {catalogReady && unavailable.length > 0 && (
        <ul aria-label="Unavailable products">
          {unavailable.map(({ productId, quantity }) => (
            <UnavailableCartItem key={productId} productId={productId} quantity={quantity} />
          ))}
        </ul>
      )}
      {catalogReady && !isEmpty && <CartSummary />}
    </>
  );
}
