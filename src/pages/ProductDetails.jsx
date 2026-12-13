import { useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import products from '../data/products.json';
import { CartContext } from '../CartContext';
import Missing from '../components/Missing';
import ProductImage from '../components/ProductImage';

export default function ProductDetails() {
  const { id } = useParams();
  const { addItem, lines } = useContext(CartContext);
  // الـ ID اللي في الرابط هو اللي بيحدد المنتج المطلوب.
  const product = products.find((item) => item.id === id);
  if (!product) return <Missing heading="Product not found" />;
  const quantity = lines.find((item) => item.id === id)?.quantity || 0;

  return (
    <section className="shell pt-6 sm:pt-10">
      <Link className="text-sm font-bold text-accent hover:underline" to="/">← Back to Shop</Link>
      <div className="panel mt-5 grid items-center overflow-hidden sm:grid-cols-2">
        <ProductImage key={id} product={product} />
        <div className="p-6 sm:p-8 lg:p-12">
          <p className="text-sm font-bold text-accent">{product.category}</p>
          <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-5xl">{product.name}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">{product.description}</p>
          <p className="mt-6 text-2xl font-bold text-accent">{product.price} EGP</p>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-rule pt-5">
            <button type="button" className="button button-primary px-8" onClick={() => addItem(id)}>Add to Cart</button>
            {quantity > 0 && <Link to="/cart" className="button button-light">View Cart ({quantity})</Link>}
          </div>
          <p className="mt-5 text-xs text-muted">Sample product for a storefront demo.</p>
        </div>
      </div>
    </section>
  );
}
