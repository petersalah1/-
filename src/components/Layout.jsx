import { useContext } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { CartContext } from '../CartContext';

function navClass({ isActive }) {
  return `nav-link ${isActive ? 'nav-active' : ''}`;
}

export default function Layout() {
  const { count } = useContext(CartContext);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-rule bg-paper">
        <div className="shell grid min-h-[4.25rem] grid-cols-[1fr_auto_auto] items-center gap-2 py-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
          <Link to="/" className="inline-flex w-fit items-center gap-2" aria-label="Ember and Wick home">
            <img src="./favicon.svg" alt="" width="32" height="32" />
            <span className="font-display text-lg font-bold whitespace-nowrap sm:text-2xl">Ember &amp; Wick</span>
          </Link>
          <nav aria-label="Main navigation">
            <NavLink end to="/" className={navClass}>Shop</NavLink>
          </nav>
          <NavLink to="/cart" className={(state) => `${navClass(state)} justify-self-end`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 9h14l1.5 12h-17zM9 10V6a3 3 0 0 1 6 0v4" strokeLinejoin="round"/></svg>
            Cart <span className="rounded-full bg-wash px-1.5 py-0.5 text-xs font-bold text-accent" aria-live="polite">{count}</span>
          </NavLink>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="mt-16 bg-[#271d20] text-[#e0d2c8]">
        <div className="shell grid gap-8 py-10 sm:grid-cols-[2fr_1fr_1fr]">
          <div><p className="font-display text-2xl text-white">Ember &amp; Wick</p><p className="mt-2 max-w-xs text-sm leading-relaxed">Scented candles for slower mornings and softer evenings.</p></div>
          <div><p className="eyebrow text-brass">Shop</p><Link className="mt-3 block text-sm hover:underline" to="/">The Collection</Link><Link className="mt-2 block text-sm hover:underline" to="/cart">Your Cart</Link></div>
          <div><p className="eyebrow text-brass">Project</p><a className="mt-3 block text-sm hover:underline" href="./photo-credits.txt">Photo Credits</a><p className="mt-2 text-sm">Student marketing concept</p></div>
        </div>
        <div className="border-t border-white/15"><p className="shell py-5 text-xs">Demo storefront. No real orders or payments.</p></div>
      </footer>
    </div>
  );
}
