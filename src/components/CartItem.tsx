import { memo } from 'react';
import { changeQuantity, removeItem, selectProductQuantity } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectProductById } from '../store/productsSlice';
import { QuantityControl } from './QuantityControl';

interface CartItemProps {
  productId: number;
}

export const CartItem = memo(function CartItem({ productId }: CartItemProps) {
  const dispatch = useAppDispatch();
  const product = useAppSelector((state) => selectProductById(state, productId));
  const quantity = useAppSelector((state) => selectProductQuantity(state, productId));
  if (!product || quantity === undefined) return null;

  return (
    <li className="cart-item" aria-label={product.title}>
      <strong>{product.title}</strong>
      <div>
        <span>
          ${product.price.toFixed(2)} × {quantity}
        </span>
        <strong>${(product.price * quantity).toFixed(2)}</strong>
      </div>
      <div>
        <QuantityControl
          quantity={quantity}
          onChange={(next) => dispatch(changeQuantity({ productId, quantity: next }))}
        />
        <button
          type="button"
          aria-label={`Remove ${product.title}`}
          onClick={() => dispatch(removeItem(productId))}
        >
          Remove
        </button>
      </div>
    </li>
  );
});
