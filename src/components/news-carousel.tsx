'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ResilientImage } from '@/components/resilient-image';
import type { EditorialNews } from '@/data/editorial-news';

type NewsCarouselProps = { items: EditorialNews[] };

export function NewsCarousel({ items }: NewsCarouselProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const lastIndex = items.length - 1;

  useEffect(() => {
    if (paused || items.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => current === lastIndex ? 0 : current + 1), 6500);
    return () => window.clearInterval(timer);
  }, [items.length, lastIndex, paused]);

  const goTo = (index: number) => setActive((index + items.length) % items.length);

  return <div className="news-carousel relative overflow-hidden bg-[#242321] text-white" role="region" aria-roledescription="carrossel" aria-label="Notícias em destaque da Ollits" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }} onPointerDown={(event) => { startX.current = event.clientX; }} onPointerUp={(event) => { if (startX.current === null) return; const distance = event.clientX - startX.current; if (Math.abs(distance) > 45) goTo(active + (distance < 0 ? 1 : -1)); startX.current = null; }} onPointerCancel={() => { startX.current = null; }}>
    <div className="news-carousel-track" style={{ transform: `translateX(-${active * 100}%)` }}>
      {items.map((item, index) => <article key={item.slug} className="news-carousel-slide" aria-hidden={active !== index}>
        <div className="news-carousel-media"><ResilientImage src={item.image} alt="" fill sizes="(max-width: 768px) 100vw, 1280px" className="object-cover opacity-65" priority={index === 0} /><div className="absolute inset-0 bg-gradient-to-r from-[#242321] via-[#242321]/80 to-[#242321]/15" /></div>
        <div className="news-carousel-copy"><div className="flex items-center gap-3"><span className="eyebrow text-[var(--acid)]">{item.category}</span><span className="h-px w-8 bg-white/40" /><time className="text-[10px] font-bold uppercase text-white/55" dateTime={item.publishedAt}>{item.displayDate}</time></div><div className="mt-auto max-w-2xl"><h3 className="display line-clamp-3 text-4xl uppercase leading-[.86] sm:text-6xl md:text-7xl">{item.title}</h3><p className="mt-4 line-clamp-4 max-w-xl text-sm leading-relaxed text-white/70">{item.summary}</p><Link href={`/noticias#${item.slug}`} className="mt-5 inline-flex border border-white px-4 py-3 text-[10px] font-black uppercase tracking-widest transition hover:bg-white hover:text-black">Ler na Ollits ↗</Link></div></div>
      </article>)}
    </div>
    <div className="absolute bottom-5 left-6 right-5 z-20 flex items-center justify-between sm:bottom-8 sm:left-10 sm:right-8"><div className="flex gap-2" aria-label="Escolher notícia">{items.map((item, index) => <button key={item.slug} type="button" aria-label={`Ir para notícia ${index + 1}`} aria-current={active === index} onClick={() => goTo(index)} className={`h-1.5 transition-all ${active === index ? 'w-10 bg-[var(--acid)]' : 'w-4 bg-white/45'}`} />)}</div><div className="flex gap-2"><button type="button" className="grid h-9 w-9 place-items-center border border-white/50 text-lg transition hover:bg-white hover:text-black" aria-label="Notícia anterior" onClick={() => goTo(active - 1)}>←</button><button type="button" className="grid h-9 w-9 place-items-center border border-white/50 text-lg transition hover:bg-white hover:text-black" aria-label="Próxima notícia" onClick={() => goTo(active + 1)}>→</button></div></div>
  </div>;
}
