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

  return (
    <div
      className="relative overflow-hidden bg-[#242321] text-white"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Notícias em destaque da Ollits"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
      onPointerDown={(event) => { startX.current = event.clientX; }}
      onPointerUp={(event) => {
        if (startX.current === null) return;
        const distance = event.clientX - startX.current;
        if (Math.abs(distance) > 45) goTo(active + (distance < 0 ? 1 : -1));
        startX.current = null;
      }}
      onPointerCancel={() => { startX.current = null; }}
    >
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${active * 100}%)` }}>
        {items.map((item) => (
          <article key={item.slug} className="relative min-w-full" aria-hidden={items[active]?.slug !== item.slug}>
            <div className="relative aspect-[16/9] min-h-[330px] overflow-hidden sm:min-h-[390px]">
              <ResilientImage src={item.image} alt="" fill sizes="(max-width: 768px) 100vw, 1280px" className="object-cover opacity-70" priority={item === items[0]} />
              <div className="absolute inset-0 bg-gradient-to-r from-[#242321] via-[#242321]/75 to-transparent" />
              <div className="relative z-10 flex h-full max-w-2xl flex-col justify-between p-6 sm:p-10 md:p-14">
                <div className="flex items-center gap-3"><span className="eyebrow text-[var(--acid)]">{item.category}</span><span className="h-px w-10 bg-white/40" /><time className="text-[10px] font-bold uppercase text-white/55 date" dateTime={item.publishedAt}>{item.displayDate}</time></div>
                <div className="mt-10"><h3 className="display max-w-xl text-4xl uppercase leading-[.85] sm:text-6xl md:text-7xl">{item.title}</h3><p className="mt-5 max-w-lg text-sm leading-relaxed text-white/70">{item.summary}</p><Link href={`/noticias#${item.slug}`} className="mt-6 inline-flex border border-white px-4 py-3 text-[10px] font-black uppercase tracking-widest transition hover:bg-white hover:text-black">Ler na Ollits ↗</Link></div>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 sm:bottom-8 sm:right-8"><button type="button" className="grid h-9 w-9 place-items-center border border-white/50 text-lg transition hover:bg-white hover:text-black" aria-label="Notícia anterior" onClick={() => goTo(active - 1)}>←</button><button type="button" className="grid h-9 w-9 place-items-center border border-white/50 text-lg transition hover:bg-white hover:text-black" aria-label="Próxima notícia" onClick={() => goTo(active + 1)}>→</button></div>
      <div className="absolute bottom-6 left-6 z-20 flex gap-2 sm:bottom-9 sm:left-10" aria-label="Escolher notícia">{items.map((item, index) => <button key={item.slug} type="button" aria-label={`Ir para notícia ${index + 1}`} aria-current={active === index} onClick={() => goTo(index)} className={`h-1.5 transition-all ${active === index ? 'w-10 bg-[var(--acid)]' : 'w-4 bg-white/45'}`} />)}</div>
    </div>
  );
}
