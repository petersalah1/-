import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../CartContext';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { addItem, lines } = useContext(CartContext);
  const quantity = lines.find((item) => item.id === product.id)?.quantity || 0;
  const url = `/products/${product.id}`;
  return (
    <article className="panel flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link to={url} className="group block overflow-hidden" aria-label={`Details for ${product.name}`}>
        <ProductImage image={product.images[0]} lazy className="aspect-[5/4] transition-transform duration-300 motion-safe:group-hover:scale-[1.035]" />
      </Link>
      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <p className="eyebrow text-accent">{product.category}</p>
        <h3 className="mt-2 font-display text-xl leading-tight font-bold sm:text-2xl"><Link to={url} className="hover:underline">{product.name}</Link></h3>
        <p className="mt-2 text-sm leading-snug text-muted">{product.notes}</p>
        <p className="mt-2 text-xs text-muted">{product.grams} g · Approx. {product.burnHours} h</p>
        <p className="mt-auto pt-4 font-bold text-accent">{product.price} EGP</p>
        <button type="button" className="button button-light mt-3 w-full px-2 sm:px-4" onClick={() => addItem(product.id)} aria-label={`Add ${product.name} to cart`}>
          {quantity > 0 ? `Add again (${quantity})` : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
