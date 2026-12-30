'use client';

import { useEffect, useState } from 'react';
import type { ProductImage } from '@/data/catalog-schema';
import { ResilientImage } from './resilient-image';

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const available = images.filter((image) => Boolean(image.src));
  const [selected, setSelected] = useState<ProductImage | undefined>(available[0]);

  useEffect(() => {
    setSelected(images.find((image) => Boolean(image.src)));
  }, [images]);

  if (!selected) return <div className="flex aspect-square items-center justify-center border border-black bg-[#e8e7df] px-8 text-center text-xs font-bold uppercase tracking-widest text-black/45">Imagem do produto indisponível</div>;

  return <div><div className="relative flex aspect-square items-center justify-center overflow-hidden border border-black bg-[#e8e7df]"><ResilientImage key={selected.src} src={selected.src} alt={selected.alt || name} fill sizes="(max-width:768px) 100vw,50vw" quality={90} className="object-contain p-8" priority /></div>{available.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">{available.slice(0, 12).map((image, index) => <button key={`${image.src}-${index}`} type="button" aria-label={`Ver imagem ${index + 1} de ${available.length}`} aria-pressed={selected.src === image.src} onClick={() => setSelected(image)} className={`relative aspect-square overflow-hidden border bg-[#e8e7df] p-1 transition ${selected.src === image.src ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]' : 'border-black/20 hover:border-black'}`}><ResilientImage src={image.src} alt="" fill sizes="100px" className="object-contain" /></button>)}</div>}</div>;
}
