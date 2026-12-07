import { CatalogBrowser } from '@/components/catalog-browser';

export const metadata = {
  title: 'Vestuário',
  description: 'Camisetas, bermudas, calças, moletons, bonés e outras peças de vestuário para a sua sessão.',
};

export default function VestuarioPage() {
  return <main className="container-ollits py-12 md:py-20"><div className="mb-12 grid gap-8 border-b border-black pb-10 md:grid-cols-[1fr_280px] md:items-end"><div><p className="eyebrow text-[var(--accent)]">Ollits Skate Shop / roupas</p><h1 className="display mt-3 text-[clamp(5rem,12vw,9rem)] uppercase leading-[.72]">Vestuário.</h1></div><p className="text-sm leading-relaxed text-black/60">Peças para vestir a cultura do skate, com camisetas, bermudas, calças, moletons, bonés e mais.</p></div><CatalogBrowser initialCategory="Vestuário" /></main>;
}
