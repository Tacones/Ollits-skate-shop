import Image from 'next/image';
import { bannerAdultoPecas, bannerHomemShape, bannerJovemProtecao, bannerLongboard, bannerMulherSkate, bannerRodas, bannerTenis, bannerVestuario } from './banner-images';

export type CategoryHeroCategory = 'Shapes' | 'Skate Completo' | 'Trucks' | 'Rodas' | 'Rolamentos' | 'Acessórios' | 'Vestuário' | 'Tênis' | 'Longboard';

type CategoryHeroProps = {
  category: CategoryHeroCategory;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
};

// Mesmo padrão dos banners de categoria: pessoa segurando o produto,
// imagem preenchendo sem moldura, título leve logo abaixo.
const bannerByCategory: Record<CategoryHeroCategory, string> = {
  Shapes: bannerHomemShape,
  'Skate Completo': bannerMulherSkate,
  Trucks: bannerAdultoPecas,
  Rodas: bannerRodas,
  Rolamentos: bannerRodas,
  Acessórios: bannerJovemProtecao,
  Vestuário: bannerVestuario,
  Tênis: bannerTenis,
  Longboard: bannerLongboard,
};

export function CategoryHero({ category, eyebrow, title, description, detail }: CategoryHeroProps) {
  return (
    <section className="mb-8 md:mb-10">
      <div className="relative aspect-[21/9] overflow-hidden rounded-3xl sm:aspect-[3/1]">
        <Image src={bannerByCategory[category]} alt={`Pessoa com produto de ${category} na Ollits`} fill sizes="(max-width:768px) 100vw, 1200px" quality={90} className="object-cover" priority />
      </div>
      <p className="eyebrow mt-4 text-[var(--accent)]">{eyebrow}</p>
      <h1 className="display mt-1.5 text-4xl uppercase leading-[.9] sm:text-5xl">{title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-black/60">{description}</p>
      <p className="mt-2 text-[10px] font-black uppercase tracking-[.12em] text-black/45">{detail}</p>
    </section>
  );
}
