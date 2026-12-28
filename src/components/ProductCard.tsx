import { Link } from 'react-router';
import { addItem, changeQuantity, selectProductQuantity } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectProductById } from '../store/productsSlice';
import { QuantityControl } from './QuantityControl';

interface ProductCardProps {
  productId: number;
}

export function ProductCard({ productId }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const product = useAppSelector((state) => selectProductById(state, productId));
  const quantity = useAppSelector((state) => selectProductQuantity(state, productId));
  if (!product) return null;

  return (
    <li className="product-card">
      <img src={import.meta.env.BASE_URL + product.image} alt={product.title} />
      <h2>
        <Link to={`/products/${productId}`}>{product.title}</Link>
      </h2>
      <span>${product.price.toFixed(2)}</span>
      {quantity === undefined ? (
        <button type="button" onClick={() => dispatch(addItem(productId))}>
          Add to cart
        </button>
      ) : (
        <QuantityControl
          quantity={quantity}
          onChange={(next) => dispatch(changeQuantity({ productId, quantity: next }))}
        />
      )}
    </li>
  );
}
