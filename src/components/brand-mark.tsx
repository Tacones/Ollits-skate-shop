import { brandInitial, brandSlug } from '@/data/brands';

export function BrandMark({ brand }: { brand: string }) {
  return <span className="inline-flex max-w-full items-center gap-2 text-[9px] font-black uppercase tracking-[.14em] text-[var(--accent)]" aria-label={`Marca ${brand}`} title={`Marca ${brand}`}><span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--accent)] text-[9px] text-white">{brandInitial(brand)}</span><span className="truncate">{brand}</span><span className="sr-only">({brandSlug(brand)})</span></span>;
}
