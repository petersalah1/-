import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../CartContext';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { addItem, lines } = useContext(CartContext);
  const quantity = lines.find((item) => item.id === product.id)?.quantity || 0;
  const url = `/products/${product.id}`;
  return (
    <article className="panel flex h-full flex-col overflow-hidden">
      <Link to={url} className="block" aria-label={`Details for ${product.name}`}>
        <ProductImage product={product} lazy />
      </Link>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <p className="text-xs font-semibold text-muted">{product.category}</p>
        <h3 className="mt-1.5 text-[1.04rem] font-bold"><Link to={url} className="hover:underline">{product.name}</Link></h3>
        <p className="mt-auto pt-3 font-bold text-accent">{product.price} EGP</p>
        <button type="button" className="button button-primary mt-4 w-full px-2 sm:px-4" onClick={() => addItem(product.id)}
          aria-label={`Add ${product.name} to cart`}>
          {quantity > 0 ? `Add again (${quantity} in cart)` : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
