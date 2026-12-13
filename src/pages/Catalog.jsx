import { useState } from 'react';
import products from '../data/products.json';
import ProductCard from '../components/ProductCard';

const categories = [...new Set(products.map((product) => product.category))];

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const query = search.trim().toLowerCase();

  // البحث والعيلة العطرية لازم يطابقوا في نفس الوقت علشان الشمعة تظهر.
  const results = products.filter((product) =>
    `${product.name} ${product.notes}`.toLowerCase().includes(query) && (!category || product.category === category),
  );

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#1f1416] text-white">
        <img src="./images/hero.webp" alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[center_64%] opacity-75 sm:w-[64%] sm:opacity-100" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#1f1416] via-[#1f1416]/85 to-[#1f1416]/10" />
        <div className="shell flex min-h-[410px] items-center py-16 sm:min-h-[470px] sm:py-20">
          <div className="max-w-[37rem]">
            <p className="eyebrow mb-5 text-brass">The Scented Candle Collection</p>
            <h1 className="font-display text-[2.95rem] leading-[.99] tracking-tight sm:text-[4.6rem]">A softer light.<br />A scent of your own.</h1>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-[#f0e2d8] sm:text-lg">From warm amber to fresh eucalyptus, find a scented candle for the way you want your room to feel.</p>
            <button className="button mt-7 bg-brass px-6 text-[#2f1c1f] hover:bg-[#f7d8b5]" type="button" onClick={() => document.getElementById('catalog-title').focus()}>Shop the Collection <span className="ms-2" aria-hidden="true">↓</span></button>
          </div>
        </div>
      </section>
      <section className="shell pt-10 sm:pt-14" aria-labelledby="catalog-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-accent">Find your fragrance</p>
            <h2 id="catalog-title" tabIndex="-1" className="mt-2 scroll-mt-24 font-display text-4xl tracking-tight sm:text-5xl">Shop Scented Candles</h2>
          </div>
          <p className="text-sm text-muted" aria-live="polite">{results.length} {results.length === 1 ? 'candle' : 'candles'}</p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr] sm:gap-4">
          <label><span className="mb-1.5 block text-sm font-semibold">Search</span><input type="search" className="field" placeholder="Try amber, vanilla, or rose" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <label><span className="mb-1.5 block text-sm font-semibold">Scent family</span><select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All Scents</option>
            {categories.map((name) => <option key={name} value={name}>{name}</option>)}
          </select></label>
        </div>
        <p className="mb-6 mt-3 text-xs text-muted">Photos, prices, and approximate burn times are for this demo.</p>
        {results.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {results.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="panel p-8 text-center"><p className="font-bold">No candles match your search.</p><button type="button" className="button button-light mt-3" onClick={() => { setSearch(''); setCategory(''); }}>Clear Filters</button></div>
        )}
      </section>
    </>
  );
}
