'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ResilientImage } from '@/components/resilient-image';

type BannerProduct = {
  id: string;
  name: string;
  price: number;
  promotionalPrice?: number;
  discountPercent?: number;
  images: { src: string }[];
};

type HomeBanner = {
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  tone: string;
  product?: BannerProduct;
  badge?: string;
};

type HomeBannerCarouselProps = { slides: HomeBanner[] };

const money = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;

export function HomeBannerCarousel({ slides }: HomeBannerCarouselProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const lastIndex = slides.length - 1;

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => current === lastIndex ? 0 : current + 1), 6000);
    return () => window.clearInterval(timer);
  }, [lastIndex, paused, slides.length]);

  const goTo = (index: number) => setActive((index + slides.length) % slides.length);

  return <section className="home-banner-wrap border-y border-black/10" role="region" aria-roledescription="carrossel" aria-label="Banners da Ollits" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }} onPointerDown={(event) => { startX.current = event.clientX; }} onPointerUp={(event) => { if (startX.current === null) return; const distance = event.clientX - startX.current; if (Math.abs(distance) > 45) goTo(active + (distance < 0 ? 1 : -1)); startX.current = null; }} onPointerCancel={() => { startX.current = null; }}>
    <div className="home-banner-track" style={{ transform: `translateX(-${active * 100}%)` }}>
      {slides.map((slide, index) => <article key={`${slide.title}-${index}`} className={`home-banner-slide ${slide.tone}`} aria-hidden={active !== index}>
        <div className="container-ollits grid min-h-[390px] gap-6 py-8 sm:min-h-[430px] sm:py-10 md:grid-cols-[.9fr_1.1fr] md:items-center md:py-12">
          <div className="relative z-10 flex h-full flex-col justify-between py-2 md:py-4"><div><p className="eyebrow text-white/65">{slide.eyebrow}</p><h2 className="display mt-5 max-w-xl text-5xl uppercase leading-[.8] text-white sm:text-7xl md:text-8xl">{slide.title}</h2><p className="mt-5 max-w-md text-sm leading-relaxed text-white/75">{slide.description}</p></div><Link href={slide.href} className="mt-7 inline-flex w-fit border border-white px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-white hover:text-black">{slide.cta} ↗</Link></div>
          <Link href={slide.href} className="group relative flex min-h-[190px] items-center justify-center overflow-hidden bg-white/10 p-5 md:min-h-[320px] md:p-10"><span className="absolute left-5 top-5 text-[9px] font-black uppercase tracking-[.18em] text-white/45">Ollits / destaque {String(index + 1).padStart(2, '0')}</span>{slide.product ? <><ResilientImage src={slide.product.images[0].src} alt={slide.product.name} fill sizes="(max-width:768px) 100vw,55vw" className="object-contain p-8 transition duration-500 group-hover:scale-105 md:p-12" /><div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4"><div><p className="line-clamp-2 text-sm font-black uppercase leading-tight text-white">{slide.product.name}</p><div className="mt-2 flex items-center gap-2">{slide.product.promotionalPrice ? <><span className="text-lg font-black text-white">{money(slide.product.promotionalPrice)}</span><span className="text-xs text-white/45 line-through">{money(slide.product.price)}</span></> : <span className="text-lg font-black text-white">{money(slide.product.price)}</span>}</div></div>{slide.badge && <span className="shrink-0 bg-[var(--accent)] px-2 py-2 text-[9px] font-black uppercase text-white">{slide.badge}</span>}</div></> : <div className="relative z-10 max-w-md text-center"><p className="display text-7xl uppercase leading-[.72] text-white/90 sm:text-8xl">Ollits.<br /><span className="text-[var(--acid)]">Na rua.</span></p><p className="mt-5 text-[10px] font-black uppercase tracking-[.16em] text-white/55">Skate shop independente</p></div>}</Link>
        </div>
      </article>)}
    </div>
    <div className="container-ollits relative -mt-16 flex items-center justify-between pb-6"><div className="flex gap-2">{slides.map((slide, index) => <button key={`${slide.eyebrow}-${index}`} type="button" aria-label={`Ir para banner ${index + 1}`} aria-current={active === index} onClick={() => goTo(index)} className={`h-1.5 transition-all ${active === index ? 'w-10 bg-[var(--acid)]' : 'w-4 bg-white/45'}`} />)}</div><div className="flex gap-2"><button type="button" className="grid h-9 w-9 place-items-center border border-white/50 text-lg text-white transition hover:bg-white hover:text-black" aria-label="Banner anterior" onClick={() => goTo(active - 1)}>←</button><button type="button" className="grid h-9 w-9 place-items-center border border-white/50 text-lg text-white transition hover:bg-white hover:text-black" aria-label="Próximo banner" onClick={() => goTo(active + 1)}>→</button></div></div>
  </section>;
}
