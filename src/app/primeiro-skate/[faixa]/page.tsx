import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ParentKitCard } from '@/components/parent-kit-card';
import { CategoryBanner } from '@/components/category-banner';
import { ProductCard } from '@/components/product-card';
import { ageBandBySlug, ageBands, completesForAgeBand, helmets, parentKits, protectionKits } from '@/lib/parents';
import { whatsappUrl } from '@/lib/whatsapp';

export function generateStaticParams() {
  return ageBands.map((band) => ({ faixa: band.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ faixa: string }> }): Promise<Metadata> {
  const { faixa } = await params;
  const band = ageBandBySlug(faixa);
  if (!band) return {};
  return {
    title: `Primeiro skate para ${band.ages} | Ollits Skate Shop`,
    description: `Skates completos no tamanho certo para ${band.ages} (${band.height}, shape ${band.shapeSize}), montados e prontos para andar, com capacete e proteções.`,
  };
}

export default async function PrimeiroSkatePage({ params }: { params: Promise<{ faixa: string }> }) {
  const { faixa } = await params;
  const band = ageBandBySlug(faixa);
  if (!band) notFound();

  const completes = completesForAgeBand(band);
  const safety = [...helmets().slice(0, 2), ...protectionKits().slice(0, 2)];
  const kits = parentKits();

  return (
    <div className="container-ollits py-8 md:py-12">
      <Link href="/guia" className="mb-4 inline-block text-[10px] font-black uppercase underline">← Guia de tamanho</Link>
      <CategoryBanner label={band.label} title={`Skate certo para ${band.ages}`} />
      <p className="max-w-2xl text-base leading-relaxed text-black/65">{band.summary}</p>
      <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-black uppercase tracking-widest">
        <span className="border border-black bg-white px-3 py-2">Altura {band.height}</span>
        <span className="border border-black bg-white px-3 py-2">Pé {band.shoe}</span>
        <span className="border border-black bg-white px-3 py-2">Shape {band.shapeSize}</span>
        <span className="border border-black bg-white px-3 py-2">Montado e pronto para andar</span>
      </div>

      <section className="mt-10" aria-labelledby="completos-title">
        <h2 id="completos-title" className="display text-4xl uppercase leading-[.85] md:text-6xl">Completos indicados</h2>
        <p className="mt-3 max-w-xl text-sm text-black/60">Curadoria da Ollits para essa faixa etária, a partir do catálogo real da loja. Todos vêm montados.</p>
        <div className="catalog-grid-compact mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
          {completes.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="seguranca-title">
        <h2 id="seguranca-title" className="display text-4xl uppercase leading-[.85] md:text-6xl">Segurança junto</h2>
        <p className="mt-3 max-w-xl text-sm text-black/60">Capacete e proteções do tamanho da criança. Quem aprende protegido, aprende por mais tempo.</p>
        <div className="catalog-grid-compact mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
          {safety.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="kits-faixa-title">
        <h2 id="kits-faixa-title" className="display text-4xl uppercase leading-[.85] md:text-6xl">Ou leve o kit fechado</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {kits.map((kit) => <ParentKitCard key={kit.slug} kit={kit} featured={kit.slug === 'kit-seguro'} />)}
        </div>
      </section>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-5 bg-[#242321] p-6 text-white md:p-8">
        <p className="max-w-md text-sm leading-relaxed text-white/75">Não achou o tamanho ou quer confirmar antes de pagar? Atendimento humano no WhatsApp, troca de tamanho e frete grátis acima de R$ 299.</p>
        <a href={whatsappUrl(`Olá, Ollits! Quero um skate para meu filho(a) de ${band.ages}. Pode confirmar o tamanho certo?`)} target="_blank" rel="noreferrer" className="bg-[var(--accent)] px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-black">
          Confirmar no WhatsApp
        </a>
      </div>
    </div>
  );
}
