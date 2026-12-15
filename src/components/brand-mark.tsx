import { brandSlug } from '@/data/brands';

export function BrandMark({ brand }: { brand: string }) {
  return <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-black/55" aria-label={`Marca ${brand}`} title={`Marca ${brand}`}><span aria-hidden="true" className="inline-flex h-2 w-2 rounded-full bg-black" /><span>{brand}</span><span className="sr-only">({brandSlug(brand)})</span></span>;
}
