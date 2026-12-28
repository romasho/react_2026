import { CartSummary } from './CartSummary';
import { CartItem } from './CartItem';
import { UnavailableCartItem } from './UnavailableCartItem';
import { selectCartItems, selectUnavailableCartItems } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';

export function CartContents() {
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
