import { CatalogBrowser } from '@/components/catalog-browser';
import { CategoryHero } from '@/components/category-hero';

export const metadata = {
  title: 'Tênis',
  description: 'Tênis para skate e para o dia a dia, com modelos Tesla, OUS, Say Skateboards e outras marcas.',
};

export default function TenisPage() {
  return <main className="container-ollits py-10 md:py-16"><CategoryHero category="Tênis" eyebrow="Ollits / impacto e estilo" title="Tênis." description="Mais do que visual: um bom tênis acompanha impacto, aderência e horas de sessão. Aqui, o calçado entra no setup e na rotina." detail="Modelos selecionados para andar, viver e repetir." /><CatalogBrowser initialCategory="Tênis" showCategoryFilters={false} /></main>;
}
