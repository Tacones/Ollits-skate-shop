'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ResilientImage } from '@/components/resilient-image';

export type BuildStep = {
  title: string;
  text: string;
  image?: string;
  imageAlt: string;
  href: string;
};

const STEP_MS = 3600;

/**
 * "Como montar um skate" em etapas com sensação de vídeo:
 * autoplay com barra de progresso, pausa ao tocar/hover, setas e dots.
 * Imagens reais do catálogo, textos próprios da Ollits.
 */
export function HowToBuild({ steps }: { steps: BuildStep[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);
  const touchX = useRef<number | null>(null);
  const [video, setVideo] = useState<{ src: string; poster: string } | null>(null);

  useEffect(() => {
    let alive = true;
    import('./build-video-data').then((data) => {
      if (alive) setVideo({ src: data.buildVideoSrc, poster: data.buildVideoPoster });
    }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  const go = useCallback(
    (next: number) => {
      setIndex(((next % steps.length) + steps.length) % steps.length);
      setCycle((value) => value + 1);
    },
    [steps.length],
  );

  useEffect(() => {
    if (paused || steps.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => go(index + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, cycle, go, steps.length]);

  if (!steps.length) return null;
  const step = steps[index];

  return (
    <section aria-label="Como montar um skate" className="container-ollits py-8 md:py-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--accent)]">Passo a passo, sem mistério</p>
          <h2 className="display mt-2 text-4xl uppercase leading-[.85] sm:text-5xl">Como montar um skate</h2>
        </div>
        <Link href="/monte-seu-skate" className="text-[10px] font-black uppercase underline underline-offset-4">
          Montar o meu guiado ↗
        </Link>
      </div>

      <video
        className="mb-4 aspect-video w-full rounded-3xl bg-black object-cover"
        src={video?.src}
        poster={video?.poster}
        autoPlay
        muted
        loop
        playsInline
        controls
        preload="metadata"
        aria-label="Vídeo: como montar um skate em 6 etapas"
      />

      <div
        className="relative overflow-hidden rounded-3xl bg-[#171614] text-white"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(event) => {
          setPaused(true);
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          const start = touchX.current;
          touchX.current = null;
          if (start === null) return;
          const delta = event.changedTouches[0].clientX - start;
          if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
          window.setTimeout(() => setPaused(false), 2500);
        }}
      >
        {/* Progresso estilo vídeo */}
        <div className="absolute inset-x-0 top-0 z-20 flex gap-1 p-3" aria-hidden="true">
          {steps.map((item, itemIndex) => (
            <span key={item.title} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              {itemIndex < index ? (
                <span className="block h-full w-full bg-white" />
              ) : itemIndex === index ? (
                <span
                  key={`${index}-${cycle}`}
                  className="build-progress block h-full bg-[var(--accent)]"
                  style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                />
              ) : null}
            </span>
          ))}
        </div>

        <div key={step.title} className="build-step grid md:grid-cols-2">
          <div className="relative aspect-[4/3] bg-[#ebe9e2] md:aspect-auto md:min-h-[380px]">
            {step.image ? (
              <ResilientImage src={step.image} alt={step.imageAlt} fill sizes="(max-width:768px) 100vw, 50vw" className="object-contain p-6" />
            ) : null}
            <span className="display absolute left-4 top-8 text-6xl text-black/15">{index + 1}</span>
          </div>
          <div className="flex flex-col justify-center p-6 md:p-10">
            <p className="text-[10px] font-black uppercase tracking-[.25em] text-white/55">
              Etapa {index + 1} de {steps.length}
            </p>
            <h3 className="display mt-2 text-4xl uppercase leading-[.9] sm:text-5xl">{step.title}</h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">{step.text}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={step.href} className="btn-primary">Ver opções</Link>
              <Link href="/monte-seu-skate" className="text-[10px] font-black uppercase underline underline-offset-4">
                Ou monte guiado com a gente
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-4 right-4 z-20 flex gap-2">
          <button type="button" aria-label="Etapa anterior" onClick={() => go(index - 1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/40 text-lg font-black backdrop-blur transition hover:bg-[var(--accent)]">‹</button>
          <button type="button" aria-label="Próxima etapa" onClick={() => go(index + 1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/40 text-lg font-black backdrop-blur transition hover:bg-[var(--accent)]">›</button>
        </div>
        <div className="absolute bottom-5 left-6 z-20 flex gap-1.5">
          {steps.map((item, itemIndex) => (
            <button
              key={item.title}
              type="button"
              aria-label={`Ir para etapa ${itemIndex + 1}: ${item.title}`}
              aria-current={itemIndex === index}
              onClick={() => go(itemIndex)}
              className={`h-2 rounded-full transition-all ${itemIndex === index ? 'w-7 bg-[var(--accent)]' : 'w-2 bg-white/40 hover:bg-white'}`}
            />
          ))}
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-black/50">
        Na Ollits você não precisa montar sozinho: a gente monta, revisa e envia pronto para andar.
      </p>
    </section>
  );
}
