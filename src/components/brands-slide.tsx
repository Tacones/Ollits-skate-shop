import Link from 'next/link';

/** Logomarcas em slide: wordmarks tipográficos das marcas reais do catálogo. */
export function BrandsSlide({ brands }: { brands: string[] }) {
  if (!brands.length) return null;
  const loop = [...brands, ...brands];
  return (
    <section aria-label="Marcas da Ollits" className="border-y border-black/10 bg-white py-8 md:py-10">
      <div className="container-ollits mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--accent)]">Quem a gente vende</p>
          <h2 className="display mt-2 text-4xl uppercase leading-[.85] sm:text-5xl">Marcas</h2>
        </div>
        <Link href="/loja" className="text-[10px] font-black uppercase underline underline-offset-4">Ver a loja ↗</Link>
      </div>
      <div className="brands-marquee overflow-hidden" aria-label="Deslize para ver as marcas">
        <div className="brands-track">
          {loop.map((brand, index) => (
            <Link
              key={`${brand}-${index}`}
              href={`/loja?marca=${encodeURIComponent(brand)}`}
              aria-hidden={index >= brands.length}
              tabIndex={index >= brands.length ? -1 : undefined}
              className="brand-wordmark"
              title={`Ver produtos ${brand}`}
            >
              {brand}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
