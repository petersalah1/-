import { useState } from 'react';

export default function ProductImage({ image, lazy = false, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? (image.fallback || './images/placeholder.svg') : image.url}
      alt={image.alt}
      width="640"
      height="640"
      loading={lazy ? 'lazy' : undefined}
      className={`w-full bg-wash object-cover ${className || 'aspect-square'}`}
      onError={() => setFailed(true)}
    />
  );
}
