import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../CartContext';
import ProductImage from '../components/ProductImage';

export default function Cart() {
  const { lines, total, count, addItem, removeItem } = useContext(CartContext);
  return (
    <section className="shell pt-6 sm:pt-10">
      <Link className="text-sm font-bold text-accent hover:underline" to="/">← Continue Shopping</Link>
      <h1 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">Shopping Cart</h1>
      {lines.length === 0 ? (
        <div className="panel mt-5 p-10 text-center">
          <p className="font-bold">Your cart is empty.</p>
          <Link to="/" className="button button-primary mt-5">Browse Products</Link>
        </div>
      ) : (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
          <ul className="panel divide-y divide-rule">
            {lines.map(({ id, quantity, product }) => (
              <li key={id} className="flex flex-wrap items-center gap-3 p-4 sm:gap-4 sm:p-5">
                <Link to={`/products/${id}`} className="w-16 shrink-0 sm:w-24" aria-label={`Details for ${product.name}`}>
                  <ProductImage image={product.images[0]} className="aspect-square rounded-xl" />
                </Link>
                <div className="min-w-28 flex-1">
                  <Link className="font-bold hover:underline" to={`/products/${id}`}>{product.name}</Link>
                  <p className="mt-1 text-sm text-muted">{quantity} × {product.price} EGP</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="button button-light px-3" onClick={() => addItem(id)} aria-label={`Add one more ${product.name}`}>+1</button>
                  <button type="button" className="button button-light px-3" onClick={() => removeItem(id)} aria-label={`Remove ${product.name} from cart`}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <aside className="panel p-5" aria-label="Cart summary">
            <h2 className="text-xl font-bold">Cart Summary</h2>
            <p className="mt-2 text-sm text-muted">Items: {count}</p>
            <p className="mt-4 flex justify-between gap-2 border-t border-rule pt-4 font-bold" aria-live="polite">
              <span>Total</span><span className="text-accent">{total} EGP</span>
            </p>
            <p className="mt-4 text-xs text-muted">Demo only. No payment or shipping.</p>
          </aside>
        </div>
      )}
    </section>
  );
}
