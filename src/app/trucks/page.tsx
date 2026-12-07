import { CatalogBrowser } from '@/components/catalog-browser';
import { CategoryHero } from '@/components/category-hero';

export const metadata = {
  title: 'Trucks',
  description: 'Trucks para skate em diferentes medidas e marcas, selecionados para montar seu setup.',
};

export default function TrucksPage() {
  return <main className="container-ollits py-10 md:py-16"><CategoryHero category="Trucks" eyebrow="Ollits / controle e resposta" title="Trucks." description="O truck é a ponte entre seu corpo e o shape. Ele define estabilidade, curva e a resposta do skate em cada manobra." detail="Escolha largura, altura e construção para o seu jeito de andar." /><CatalogBrowser initialCategory="Trucks" showCategoryFilters={false} /></main>;
}
