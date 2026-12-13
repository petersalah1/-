import { useState } from 'react';
import products from '../data/products.json';
import ProductCard from '../components/ProductCard';

const categories = [...new Set(products.map((product) => product.category))];

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const query = search.trim().toLowerCase();

  // البحث والقسم لازم يطابقوا في نفس الوقت علشان المنتج يظهر.
  const results = products.filter((product) =>
    product.name.toLowerCase().includes(query) && (!category || product.category === category),
  );

  return (
    <>
      <section className="relative isolate overflow-hidden bg-gray-900 text-white">
        <img src="./images/hero.webp" alt="" className="absolute inset-0 -z-20 size-full object-cover object-[center_54%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-gray-950/90 via-gray-950/60 to-gray-950/25" />
        <div className="shell flex min-h-[360px] items-center py-14 sm:min-h-[420px] sm:py-16">
          <div className="max-w-xl">
            <p className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white">Home &amp; Kitchen</p>
            <h1 className="text-[2.55rem] leading-[1.06] font-bold tracking-tight text-balance sm:text-6xl">Everyday essentials for a well-loved home.</h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-gray-100 sm:text-lg">Discover simple pieces for cooking, serving, and keeping your space in order.</p>
            <button className="button button-primary mt-6" type="button" onClick={() => document.getElementById('catalog-title').focus()}>
              Browse Products <span className="ms-2" aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
      </section>
      <section className="shell pt-9 sm:pt-12" aria-labelledby="catalog-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
          <div>
            <p className="text-sm font-bold text-accent">Our Products</p>
            <h2 id="catalog-title" tabIndex="-1" className="mt-1 scroll-mt-24 text-3xl font-bold tracking-tight sm:text-4xl">Shop Home &amp; Kitchen</h2>
          </div>
          <p className="text-sm text-muted" aria-live="polite">{results.length} {results.length === 1 ? 'product' : 'products'}</p>
        </div>
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr] sm:gap-4">
          <label>
            <span className="mb-1.5 block text-sm font-semibold">Search</span>
            <input type="search" className="field" placeholder="Search by product name" value={search}
              onChange={(event) => setSearch(event.target.value)} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-semibold">Category</span>
            <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All Categories</option>
              {categories.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
        </div>
        {results.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {results.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="panel p-8 text-center">
            <p className="font-bold">No products match your search.</p>
            <button type="button" className="button button-light mt-3" onClick={() => { setSearch(''); setCategory(''); }}>
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}
