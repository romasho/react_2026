import { memo } from 'react';
import { useAppSelector } from '../store/hooks';
import { selectProductIds } from '../store/productsSlice';
import { ProductCard } from './ProductCard';

export const ProductList = memo(function ProductList() {
  const isLoading = useAppSelector((state) => state.products.isLoading);
  const error = useAppSelector((state) => state.products.error);
  const productIds = useAppSelector(selectProductIds);

  if (isLoading) return <output>Loading products…</output>;
  if (error !== null) return <p role="alert">{error}</p>;
  if (productIds.length === 0) return <p>No products available.</p>;

  return (
    <ul className="product-list" aria-label="Products">
      {productIds.map((productId) => (
        <ProductCard key={productId} productId={productId} />
      ))}
    </ul>
  );
});
