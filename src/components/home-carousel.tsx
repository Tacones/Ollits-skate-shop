'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ResilientImage } from './resilient-image';
import { ollitsLogoSrc } from './logo-data';

export type HomeSlide = {
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  image: string;
  imageAlt: string;
  tone: 'dark' | 'red' | 'light';
};

const tones = {
  dark: 'bg-[#242321] text-white',
  red: 'bg-[var(--accent)] text-white',
  light: 'bg-[#e8e5dc] text-[#171614]',
} as const;

/** Carrossel leve da home: sem biblioteca, autoplay pausável e swipe nativo. */
export function HomeCarousel({ slides }: { slides: HomeSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((next: number) => {
    setIndex(((next % slides.length) + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques da Ollits"
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(event) => { touchX.current = event.touches[0].clientX; setPaused(true); }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchX.current;
        if (Math.abs(delta) > 42) go(index + (delta < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((slide, slideIndex) => {
          const Title = slideIndex === 0 ? 'h1' : 'h2';
          return (
            <article key={slide.title} aria-hidden={slideIndex !== index} className={`w-full shrink-0 ${tones[slide.tone]}`}>
              <div className="container-ollits grid items-center gap-5 py-7 sm:py-10 md:grid-cols-[1.05fr_.95fr] md:py-14">
                <div className="order-2 md:order-1">
                  {slideIndex === 0 && (
                    <div className="mb-4 inline-block rounded-2xl bg-white px-3 py-2 shadow-sm">
                      <Image src={ollitsLogoSrc} alt="Ollits Skate Shop — skateboard streetwear" width={800} height={329} priority className="h-auto w-40 object-contain sm:w-48" />
                    </div>
                  )}
                  <p className={`eyebrow ${slide.tone === 'light' ? 'text-[var(--accent)]' : 'text-white/70'}`}>{slide.eyebrow}</p>
                  <Title className="display mt-3 max-w-xl text-4xl uppercase leading-[.88] sm:text-6xl md:text-7xl">{slide.title}</Title>
                  <p className={`mt-4 max-w-md text-sm leading-relaxed ${slide.tone === 'light' ? 'text-black/65' : 'text-white/75'}`}>{slide.text}</p>
                  <Link
                    href={slide.href}
                    tabIndex={slideIndex === index ? undefined : -1}
                    className={slide.tone === 'light' ? 'btn-dark mt-6' : 'btn-light mt-6'}
                  >
                    {slide.cta} ↗
                  </Link>
                </div>
                <div className="relative order-1 h-52 overflow-hidden rounded-3xl sm:h-64 md:order-2 md:h-80">
                  <ResilientImage
                    src={slide.image}
                    alt={slide.imageAlt}
                    fill
                    priority={slideIndex === 0}
                    sizes="(max-width:768px) 100vw, 46vw" quality={90}
                    className="object-cover"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-between px-3 sm:px-5">
        <button type="button" aria-label="Banner anterior" onClick={() => go(index - 1)} className="pointer-events-auto grid h-10 w-10 place-items-center border border-black/20 bg-white text-lg font-black text-black shadow-sm transition hover:bg-black hover:text-white">‹</button>
        <div className="pointer-events-auto flex gap-2" role="tablist" aria-label="Escolher banner">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.title}
              type="button"
              role="tab"
              aria-selected={slideIndex === index}
              aria-label={`Banner ${slideIndex + 1}: ${slide.title}`}
              onClick={() => go(slideIndex)}
              className={`h-2.5 transition-all ${slideIndex === index ? 'w-8 bg-[var(--accent)]' : 'w-2.5 bg-black/30 hover:bg-black/60'}`}
            />
          ))}
        </div>
        <button type="button" aria-label="Próximo banner" onClick={() => go(index + 1)} className="pointer-events-auto grid h-10 w-10 place-items-center border border-black/20 bg-white text-lg font-black text-black shadow-sm transition hover:bg-black hover:text-white">›</button>
      </div>
    </section>
  );
}
