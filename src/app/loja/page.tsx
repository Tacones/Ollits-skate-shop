import { CatalogBrowser } from '@/components/catalog-browser';
import { CategoryBanner } from '@/components/category-banner';
import { filterCategories } from '@/data/catalog-schema';

export const metadata = { title: 'Loja', description: 'Shapes, trucks, rodas, rolamentos, tênis e roupas para skate. Pague no Pix ou em até 6x no cartão, com envio para todo o Brasil.' };


export default async function LojaPage({ searchParams }: { searchParams: Promise<{ categoria?: string | string[]; q?: string | string[] }> }) {
  const params = await searchParams;
  const requested = Array.isArray(params.categoria) ? params.categoria[0] : params.categoria;
  const requestedQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const validCategory = requested && (filterCategories as readonly string[]).includes(requested) ? requested : undefined;
  return <div className="container-ollits py-8 md:py-12">{validCategory ? <CategoryBanner label={validCategory} /> : <div className="mb-8 border-b border-black pb-6"><h1 className="display text-[clamp(2.6rem,7vw,4.5rem)] uppercase leading-[.85]">A loja</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-black/60">Skates completos, peças e proteção com ajuda para pais: filtre por idade, categoria ou busque pelo nome.</p></div>}<CatalogBrowser initialCategory={validCategory ? validCategory as 'Shapes' : 'Todos'} showCategoryFilters={!validCategory} initialQuery={requestedQuery ?? ''}/></div>;
}
