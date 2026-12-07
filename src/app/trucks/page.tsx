import { CatalogBrowser } from '@/components/catalog-browser';

export const metadata = {
  title: 'Trucks',
  description: 'Trucks para skate em diferentes medidas e marcas, selecionados para montar seu setup.',
};

export default function TrucksPage() {
  return <main className="container-ollits py-12 md:py-20"><div className="mb-12 grid gap-8 border-b border-black pb-10 md:grid-cols-[1fr_280px] md:items-end"><div><p className="eyebrow text-[var(--accent)]">Ollits Skate Shop / trucks</p><h1 className="display mt-3 text-[clamp(5rem,12vw,9rem)] uppercase leading-[.72]">Trucks.</h1></div><p className="text-sm leading-relaxed text-black/60">Trucks e eixos para skate em diferentes medidas, marcas e estilos. Escolha o componente certo para o seu setup.</p></div><CatalogBrowser initialCategory="Trucks" /></main>;
}
