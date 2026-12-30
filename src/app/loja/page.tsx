import { CatalogBrowser } from '@/components/catalog-browser';
import { CategoryBanner } from '@/components/category-banner';
import { filterCategories } from '@/data/catalog-schema';

export const metadata = { title: 'Loja', description: 'Shapes, trucks, rodas, rolamentos, tênis e roupas para skate. Pague no Pix ou em até 6x no cartão, com envio para todo o Brasil.' };


export default async function LojaPage({ searchParams }: { searchParams: Promise<{ categoria?: string | string[]; q?: string | string[] }> }) {
  const params = await searchParams;
  const requested = Array.isArray(params.categoria) ? params.categoria[0] : params.categoria;
  const requestedQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const validCategory = requested && (filterCategories as readonly string[]).includes(requested) ? requested : undefined;
  return <div className="container-ollits py-8 md:py-12">{<CategoryBanner label={validCategory ?? 'A loja'} />}<CatalogBrowser initialCategory={validCategory ? validCategory as 'Shapes' : 'Todos'} showCategoryFilters={!validCategory} initialQuery={requestedQuery ?? ''}/></div>;
}
