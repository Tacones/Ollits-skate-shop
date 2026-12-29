'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

/**
 * "Como montar um skate" em vídeo próprio (6 etapas, imagens reais do
 * catálogo). Só o vídeo — sem slide de etapas duplicado.
 */
export function HowToBuild() {
  const [video, setVideo] = useState<{ src: string; poster: string } | null>(null);

  useEffect(() => {
    let alive = true;
    import('./build-video-data').then((data) => {
      if (alive) setVideo({ src: data.buildVideoSrc, poster: data.buildVideoPoster });
    }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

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
        className="aspect-video w-full rounded-3xl bg-black object-cover"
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
      <p className="mt-3 text-center text-[11px] text-black/50">
        Na Ollits você não precisa montar sozinho: a gente monta, revisa e envia pronto para andar.
      </p>
    </section>
  );
}
