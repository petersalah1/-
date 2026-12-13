import { useState } from 'react';
import ProductImage from './ProductImage';

export default function ProductGallery({ images }) {
  const [selected, setSelected] = useState(0);
  // بنغيّر رقم الصورة بس. كل الصور موجودة في نفس المنتج في JSON.
  const image = images[selected];
  return (
    <section aria-label="Product photo gallery" className="border-b border-rule bg-[#f4ebe3] p-3 sm:border-r sm:border-b-0 sm:p-5">
      <ProductImage key={image.url} image={image} className="aspect-[6/5] rounded-xl" />
      <div className="mt-3 flex gap-3" role="group" aria-label="Choose product photo">
        {images.map((photo, index) => (
          <button key={photo.url} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={selected === index}
            onClick={() => setSelected(index)} className={`w-18 overflow-hidden rounded-lg border-2 p-0.5 hover:border-accent sm:w-20 ${selected === index ? 'border-accent' : 'border-transparent'}`}>
            <img src={photo.fallback || photo.url} alt="" width="80" height="80" className="aspect-square w-full rounded-md object-cover" />
          </button>
        ))}
      </div>
    </section>
  );
}
