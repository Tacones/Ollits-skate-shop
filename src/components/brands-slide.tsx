import Link from 'next/link';

/**
 * Marcas parceiras em slide, com logos de verdade.
 * Os logos vêm do banner oficial já usado na loja (public/marcas-parceiras.jpg,
 * grade 6x2 sobre fundo preto) recortados via background-position — só das
 * marcas que a Ollits realmente vende. As demais marcas do catálogo entram
 * como wordmark tipográfico caprichado. Tudo clicável para filtrar por marca.
 */
const logoSprite: Record<string, string> = {
  'baker skateboards': '22.2% 42.9%',
  'cisco skateboard': '41.5% 42.9%',
  'diamond suppy': '61.7% 42.9%',
  'independent trucks': '80.2% 42.9%',
  'spitfire wheels': '22.2% 82.7%',
  'venture trucks': '79.6% 82.7%',
};

function spritePosition(brand: string) {
  return logoSprite[brand.trim().toLowerCase()];
}

export function BrandsSlide({ brands }: { brands: string[] }) {
  if (!brands.length) return null;
  const withLogo = brands.filter((brand) => spritePosition(brand));
  const wordmarks = brands.filter((brand) => !spritePosition(brand));
  const ordered = [...withLogo, ...wordmarks];
  const loop = [...ordered, ...ordered];
  return (
    <section aria-label="Marcas parceiras da Ollits" className="border-y border-black/10 bg-white py-8 text-black md:py-10">
      <div className="container-ollits mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--accent)]">As melhores marcas do skate estão aqui</p>
          <h2 className="display mt-2 text-4xl uppercase leading-[.85] sm:text-5xl">Nossas marcas</h2>
        </div>
        <Link href="/loja" className="text-[10px] font-black uppercase underline underline-offset-4">Ver a loja ↗</Link>
      </div>
      <div className="brands-marquee overflow-hidden" aria-label="Deslize para ver as marcas">
        <div className="brands-track">
          {loop.map((brand, index) => {
            const position = spritePosition(brand);
            return (
              <Link
                key={`${brand}-${index}`}
                href={`/loja?marca=${encodeURIComponent(brand)}`}
                aria-hidden={index >= ordered.length}
                tabIndex={index >= ordered.length ? -1 : undefined}
                className="brand-cell"
                title={`Ver produtos ${brand}`}
                aria-label={`Ver produtos ${brand}`}
              >
                {position ? (
                  <span className="brand-logo-sprite" style={{ backgroundPosition: position }} role="img" aria-label={`Logo ${brand}`} />
                ) : (
                  <span className="brand-wordmark-light">{brand}</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
