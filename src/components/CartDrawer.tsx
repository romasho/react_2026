import { cartDialogId, supportsDialogCommands } from './cartDialog';
import { CartSummary } from './CartSummary';
import { removeItem, selectCartItems, selectUnavailableCartItems } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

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
  const dispatch = useAppDispatch();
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
          {items.map(({ product, quantity }) => (
            <li key={product.id}>
              {product.title} × {quantity}
            </li>
          ))}
        </ul>
      )}
      {catalogReady && unavailable.length > 0 && (
        <ul aria-label="Unavailable products">
          {unavailable.map(({ productId, quantity }) => (
            <li key={productId}>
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
          ))}
        </ul>
      )}
      {catalogReady && !isEmpty && <CartSummary />}
    </>
  );
}
