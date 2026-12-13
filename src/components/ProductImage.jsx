import { useState } from 'react';

export default function ProductImage({ product, lazy = false, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? (product.imageFallback || './images/placeholder.svg') : product.image}
      alt={product.name}
      width="640"
      height="560"
      loading={lazy ? 'lazy' : undefined}
      className={`aspect-[8/7] w-full bg-gray-100 object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
