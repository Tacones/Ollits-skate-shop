import { CatalogBrowser } from '@/components/catalog-browser';

export const metadata = {
  title: 'Tênis',
  description: 'Tênis para skate e para o dia a dia, com modelos Tesla, OUS, Say Skateboards e outras marcas.',
};

export default function TenisPage() {
  return <main className="container-ollits py-12 md:py-20"><div className="mb-12 grid gap-8 border-b border-black pb-10 md:grid-cols-[1fr_280px] md:items-end"><div><p className="eyebrow text-[var(--accent)]">Ollits Skate Shop / calçados</p><h1 className="display mt-3 text-[clamp(5rem,12vw,9rem)] uppercase leading-[.72]">Tênis.</h1></div><p className="text-sm leading-relaxed text-black/60">Tênis para acompanhar sua sessão e o seu dia a dia, com modelos selecionados da nossa curadoria.</p></div><CatalogBrowser initialCategory="Tênis" /></main>;
}
