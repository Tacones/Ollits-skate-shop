import { CatalogBrowser } from '@/components/catalog-browser';
import { CategoryHero } from '@/components/category-hero';

export const metadata = {
  title: 'Vestuário',
  description: 'Camisetas, bermudas, calças, moletons, bonés e outras peças de vestuário para a sua sessão.',
};

export default function VestuarioPage() {
  return <main className="container-ollits py-10 md:py-16"><CategoryHero category="Vestuário" eyebrow="Ollits / identidade na rua" title="Vestuário." description="O skate também se expressa no que você veste. Peças para a sessão, para a rua e para carregar sua identidade sem esforço." detail="Camisetas, bermudas, moletons, bonés e mais." /><CatalogBrowser initialCategory="Vestuário" showCategoryFilters={false} /></main>;
}
