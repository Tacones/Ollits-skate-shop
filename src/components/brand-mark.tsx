import { brandInitial, brandSlug } from '@/data/brands';

export function BrandMark({ brand }: { brand: string }) {
  return <span className="brand-wordmark" aria-label={`Marca ${brand}`} title={`Marca ${brand}`}><span aria-hidden="true" className="brand-wordmark-initial">{brandInitial(brand)}</span><span className="brand-wordmark-name">{brand}</span><span className="sr-only">({brandSlug(brand)})</span></span>;
}
