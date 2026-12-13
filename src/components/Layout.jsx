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
        <div className="shell grid min-h-16 grid-cols-[1fr_auto_auto] items-center gap-2 py-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
          <Link to="/" className="inline-flex w-fit items-center gap-1.5 sm:gap-2" aria-label="Rokn Store home">
            <img src="./favicon.svg" alt="" width="34" height="34" />
            <span className="text-lg leading-none font-extrabold tracking-tight sm:text-xl">Rokn<span className="text-accent">Store</span></span>
          </Link>
          <nav aria-label="Main navigation">
            <NavLink end to="/" className={navClass}>Shop</NavLink>
          </nav>
          <NavLink to="/cart" className={({ isActive }) => `nav-link justify-self-end ${isActive ? 'nav-active' : ''}`}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 4h2l2.3 10.2a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
            Cart <span className="rounded-full bg-wash px-2 py-0.5 text-xs font-bold text-accent" aria-live="polite">{count}</span>
          </NavLink>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="mt-12 bg-gray-900 text-sm text-gray-300">
        <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8">
          <span><b className="text-white">RoknStore</b> <span className="px-1 text-gray-400">/</span> Home &amp; Kitchen</span>
          <span>Student demo. No real orders or payments.</span>
        </div>
      </footer>
    </div>
  );
}
