import { brandInitial, brandSlug } from '@/data/brands';

export function BrandMark({ brand }: { brand: string }) {
  return <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-black/55" aria-label={`Marca ${brand}`} title={`Marca ${brand}`}><span aria-hidden="true" className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-black text-[8px] text-white">{brandInitial(brand)}</span><span>{brand}</span><span className="sr-only">({brandSlug(brand)})</span></span>;
}
