import { products } from '@/data/catalog';
import Image from 'next/image';
import { ResilientImage } from './resilient-image';

export type CategoryHeroCategory = 'Shapes' | 'Skate Completo' | 'Trucks' | 'Rodas' | 'Rolamentos' | 'Acessórios' | 'Vestuário' | 'Tênis' | 'Longboard';

type CategoryHeroProps = {
  category: CategoryHeroCategory;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
};

export function CategoryHero({ category, eyebrow, title, description, detail }: CategoryHeroProps) {
  const product = products.find((item) => item.available && item.images[0] && (category === 'Shapes' ? item.category.startsWith('Shape') : item.category === category));
  const image = product?.images[0];

  return <section className="category-hero mb-10 overflow-hidden border border-black bg-white md:mb-14"><div className="grid md:grid-cols-[.9fr_1.1fr]"><div className="category-hero-copy flex flex-col justify-between bg-[#242321] p-7 text-white md:p-10"><div><p className="eyebrow text-[var(--acid)]">{eyebrow}</p><div className="category-hero-title-row"><Image src="/ollits-skater.png" alt="" width={44} height={48} className="category-hero-skater" aria-hidden="true" /><h1 className="display text-6xl uppercase leading-[.76] sm:text-7xl md:text-8xl">{title}</h1></div><p className="mt-6 max-w-md text-sm leading-relaxed text-white/70">{description}</p></div><p className="mt-8 border-t border-white/20 pt-4 text-[10px] font-black uppercase tracking-[.12em] text-white/60">{detail}</p></div><div className="category-hero-visual relative min-h-[245px] bg-[#ebe9e2] md:min-h-[365px]">{image ? <ResilientImage src={image.src} alt={image.alt || `${title} Ollits Skate Shop`} fill sizes="(max-width:768px) 100vw,55vw" className="category-hero-image object-contain p-8 mix-blend-multiply md:p-14" /> : <div className="flex h-full items-center justify-center p-10 text-center text-xs font-black uppercase tracking-widest text-black/45">Curadoria Ollits<br/>{title}</div>}<span className="absolute bottom-4 right-5 text-[9px] font-black uppercase tracking-widest text-black/45">Ollits / {title}</span></div></div></section>;
}
