'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { brandLogos } from './brand-logos';

/**
 * Slide de marcas da home: carrossel manual (arrastar/setas) com loguinhos
 * padronizados, diferente do letreiro lento do rodapé para não duplicar.
 */
export function BrandCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollBy(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.min(track.clientWidth * 0.8, 640), behavior: 'smooth' });
  }

  return (
    <section className="border-y border-black/10 bg-white py-6 md:py-8" aria-labelledby="marcas-title">
      <div className="container-ollits">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-[var(--accent)]">Marcas parceiras</p>
            <h2 id="marcas-title" className="display mt-1.5 text-3xl uppercase leading-[.85] sm:text-4xl">
              Escolha pela marca
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-black/60">
              Toque no loguinho e veja só os produtos daquela marca na loja.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Ver marcas anteriores"
              className="grid h-11 w-11 place-items-center rounded-full border border-black/20 bg-white text-lg font-black transition hover:border-black hover:bg-black hover:text-white"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Ver próximas marcas"
              className="grid h-11 w-11 place-items-center rounded-full border border-black/20 bg-white text-lg font-black transition hover:border-black hover:bg-black hover:text-white"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="brand-carousel-track mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))]"
        aria-label="Carrossel de marcas parceiras"
      >
        {brandLogos.map(({ brand, logo }) => (
          <Link
            key={brand}
            href={`/loja?marca=${encodeURIComponent(brand)}`}
            aria-label={`Ver produtos ${brand}`}
            className="group w-[46vw] max-w-[220px] shrink-0 snap-start overflow-hidden rounded-3xl border border-black/10 bg-[#f7f5ef] transition hover:-translate-y-1 hover:border-black/30 hover:shadow-[6px_6px_0_rgba(181,43,50,.35)] sm:w-[220px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo}
              alt={`Logotipo ${brand}`}
              width={360}
              height={180}
              loading="lazy"
              className="h-auto w-full bg-white"
            />
            <span className="flex items-center justify-between gap-2 px-4 py-3">
              <span className="text-xs font-black uppercase tracking-wider">{brand}</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--accent)] underline underline-offset-4 group-hover:text-black">
                Ver produtos →
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
