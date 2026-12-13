import type { Metadata } from 'next';
import { NewsBrowser } from '@/components/news-browser';
import { NewsCarousel } from '@/components/news-carousel';
import { editorialNews } from '@/data/editorial-news';

export const metadata: Metadata = {
  title: 'Notícias e cultura do skate',
  description: 'Notícias, atletas, competições, estilo e cultura skate com olhar editorial da Ollits Skate Shop.',
  alternates: { canonical: '/noticias' },
  openGraph: { title: 'Notícias e cultura do skate | Ollits', description: 'O que está acontecendo no skate no Brasil e no mundo, com fontes e redação própria da Ollits.', url: '/noticias', images: ['/noticias/mundial.jpg'] },
};

export default function NoticiasPage() {
  return <>
    <section className="border-b border-black/10 bg-[#242321] py-14 text-white md:py-20"><div className="container-ollits"><p className="eyebrow text-[var(--acid)]">Ollits editorial</p><h1 className="display mt-5 max-w-4xl text-6xl uppercase leading-[.8] sm:text-8xl">O skate<br /><span className="text-[var(--acid)]">em movimento.</span></h1><p className="mt-7 max-w-2xl text-sm leading-relaxed text-white/70">Notícias, histórias e ideias para entender o skate além da manobra. Informação para quem já vive a sessão e para quem está chegando agora.</p></div></section>
    <section className="container-ollits py-8 md:py-12"><NewsCarousel items={editorialNews.slice(0, 3)} /></section>
    <section className="container-ollits pb-16 md:pb-24"><div className="mb-8 max-w-2xl"><p className="eyebrow text-[var(--accent)]">Radar Ollits</p><h2 className="display mt-3 text-5xl uppercase leading-[.82] md:text-7xl">Leia no seu<br />ritmo.</h2><p className="mt-5 text-sm leading-relaxed text-black/60">A gente resume com linguagem própria, informa a fonte e separa notícia de oferta. Sem copiar texto, sem inventar resultado e sem transformar atleta em propaganda.</p></div><NewsBrowser /></section>
  </>;
}
