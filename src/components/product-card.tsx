import Link from 'next/link';
import type { Product } from '@/data/products';
import { getProductPrice } from '@/data/catalog';
import { productWhatsAppUrl } from '@/lib/whatsapp';
import { ResilientImage } from './resilient-image';
import { BrandMark } from './brand-mark';
import { WhatsAppMark } from './whatsapp-mark';
import { TrackedWhatsAppLink } from './tracked-whatsapp-link';

export function ProductCard({ product }: { product: Product }) {
  const price = getProductPrice(product);
  const image = product.images[0];
  const displayBrand = product.brand || product.category;

  return <article className="card-hover group border border-black bg-white"><Link href={`/produto/${product.id}`} className="block"><div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#ebe9e2]">{image ? <ResilientImage src={image.src} alt={image.alt || product.name} fill sizes="(max-width:768px) 50vw,25vw" className="object-contain p-5 transition duration-300 group-hover:scale-105" /> : <div className="px-6 text-center text-[10px] font-bold uppercase tracking-widest text-black/40">Imagem indisponível</div>}{product.discountPercent ? <span className="absolute left-3 top-3 bg-[var(--accent)] px-2 py-1 text-[9px] font-black uppercase text-white">{product.discountPercentRaw || `${product.discountPercent}% OFF`}</span> : null}</div><div className="p-4"><BrandMark brand={displayBrand} /><h3 className="product-name mt-2 min-h-10">{product.name}</h3>{product.promotionalPrice !== undefined ? <p className="mt-3 text-xs text-black/40 line-through">{product.priceRaw}</p> : null}<div className="mt-1 flex items-center justify-between"><p className="text-sm font-black">R$ {price.toFixed(2).replace('.', ',')}</p><span className="text-[9px] font-black uppercase underline underline-offset-4">Detalhes ↗</span></div>{product.stock !== undefined ? <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-black/55">{product.stock > 0 ? `${product.stock} disponíveis` : 'Indisponível'}</p> : !product.available ? <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-black/55">Indisponível</p> : null}</div></Link><div className="px-4 pb-4"><TrackedWhatsAppLink href={productWhatsAppUrl(product)} source="product_card" productId={product.id} productName={product.name} className="whatsapp-button inline-flex items-center gap-2 rounded-full px-3 py-2 text-[9px] font-black uppercase tracking-widest" ariaLabel={`Tirar dúvida sobre ${product.name} no WhatsApp`}><WhatsAppMark size={14} /> WhatsApp</TrackedWhatsAppLink></div></article>;
}
