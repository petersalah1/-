import { useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import products from '../data/products.json';
import { CartContext } from '../CartContext';
import Missing from '../components/Missing';
import ProductGallery from '../components/ProductGallery';

export default function ProductDetails() {
  const { id } = useParams();
  const { addItem, lines } = useContext(CartContext);
  // الـ ID اللي في الرابط هو اللي بيحدد المنتج المطلوب.
  const product = products.find((item) => item.id === id);
  if (!product) return <Missing heading="Product not found" />;
  const quantity = lines.find((item) => item.id === id)?.quantity || 0;

  return (
    <section className="shell pt-7 sm:pt-10">
      <Link className="text-sm font-bold text-accent hover:underline" to="/">← Back to the Collection</Link>
      <div className="panel mt-5 grid items-stretch overflow-hidden sm:grid-cols-2">
        <ProductGallery key={id} images={product.images} />
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
          <p className="eyebrow text-accent">{product.category} · Scented candle</p>
          <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight lg:text-6xl">{product.name}</h1>
          <p className="mt-4 max-w-md leading-relaxed text-muted">{product.description}</p>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-rule py-5">
            <div className="col-span-2"><dt className="eyebrow text-muted">Scent Notes</dt><dd className="mt-1.5 text-sm font-semibold">{product.notes}</dd></div>
            <div><dt className="eyebrow text-muted">Size</dt><dd className="mt-1.5 text-sm font-semibold">{product.grams} g</dd></div>
            <div><dt className="eyebrow text-muted">Burn Time</dt><dd className="mt-1.5 text-sm font-semibold">Approx. {product.burnHours} hours</dd></div>
          </dl>
          <p className="mt-6 text-2xl font-bold text-accent">{product.price} EGP</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="button button-primary px-7" onClick={() => addItem(id)}>Add to Cart</button>
            {quantity > 0 && <Link to="/cart" className="button button-light">View Cart ({quantity})</Link>}
          </div>
          <p className="mt-4 text-xs text-muted">Demo specs and price. Gallery photos are for illustration.</p>
        </div>
      </div>
    </section>
  );
}
