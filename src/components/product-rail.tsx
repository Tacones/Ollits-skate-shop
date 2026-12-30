'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { Product } from '@/data/catalog-schema';
import { ProductCard } from './product-card';

/** Vitrine em slide horizontal (padrão CB): swipe no mobile, setas no desktop. */
export function ProductRail({ eyebrow, title, href, linkLabel, items, dark = false }: {
  eyebrow: string; title: string; href: string; linkLabel: string; items: Product[]; dark?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * Math.min(el.clientWidth * 0.85, 720), behavior: 'smooth' });
  };
  if (!items.length) return null;
  return (
    <section aria-label={title} className={dark ? 'bg-[#171614] py-10 text-white md:py-14' : 'py-10 md:py-14'}>
      <div className="container-ollits">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={`eyebrow ${dark ? 'text-white/60' : 'text-[var(--accent)]'}`}>{eyebrow}</p>
            <h2 className="display mt-2 text-4xl uppercase leading-[.85] sm:text-5xl md:text-6xl">{title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Link href={href} className="mr-1 text-[10px] font-black uppercase underline underline-offset-4">{linkLabel} ↗</Link>
            <button type="button" aria-label={`Voltar em ${title}`} onClick={() => scroll(-1)} className={`grid h-10 w-10 place-items-center rounded-full border text-lg font-black transition ${dark ? 'border-white/40 hover:bg-white hover:text-black' : 'border-black/25 bg-white hover:bg-black hover:text-white'}`}>‹</button>
            <button type="button" aria-label={`Avançar em ${title}`} onClick={() => scroll(1)} className={`grid h-10 w-10 place-items-center rounded-full border text-lg font-black transition ${dark ? 'border-white/40 hover:bg-white hover:text-black' : 'border-black/25 bg-white hover:bg-black hover:text-white'}`}>›</button>
          </div>
        </div>
        <div
          ref={track}
          className="flex items-stretch snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
        >
          {items.map((product) => (
            <div key={product.id} className="flex w-[46vw] max-w-[210px] shrink-0 snap-start sm:w-[30vw] lg:w-[calc(20%-13px)] lg:max-w-none">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
