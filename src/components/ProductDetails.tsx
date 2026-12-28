import { Link, useParams } from 'react-router';
import { useAppSelector } from '../store/hooks';
import { selectProductById } from '../store/productsSlice';

export function ProductDetails() {
  const { id } = useParams<'id'>();
  const productId = Number(id);
  const validId = /^[1-9]\d*$/u.test(id ?? '') && Number.isSafeInteger(productId);
  const product = useAppSelector((state) =>
    validId ? selectProductById(state, productId) : undefined,
  );
  const isLoading = useAppSelector((state) => state.products.isLoading);
  const error = useAppSelector((state) => state.products.error);

  if (isLoading) return <output>Loading product…</output>;
  if (error !== null) return <p role="alert">{error}</p>;

  return (
    <>
      <Link to="/">Back to catalog</Link>
      {product ? (
        <article className="product-details">
          <img src={import.meta.env.BASE_URL + product.image} alt={product.title} />
          <div>
            <h2>{product.title}</h2>
            <p>{product.category}</p>
            <p>{product.description}</p>
            <strong>${product.price.toFixed(2)}</strong>
          </div>
        </article>
      ) : (
        <h2>Product not found</h2>
      )}
    </>
  );
}
