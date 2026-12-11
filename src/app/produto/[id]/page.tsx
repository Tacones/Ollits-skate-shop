'use client';

import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import { getProductPrice, products } from '@/data/catalog';
import { useCart } from '@/components/cart-provider';
import { ProductGallery } from '@/components/product-gallery';
import { BrandMark } from '@/components/brand-mark';
import { productWhatsAppUrl } from '@/lib/whatsapp';
import { WhatsAppMark } from '@/components/whatsapp-mark';
import { TrackedWhatsAppLink } from '@/components/tracked-whatsapp-link';
import { ProductReviews } from '@/components/product-reviews';
import { useState } from 'react';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const product = products.find((item) => item.id === id);
  const { add } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>();
  if (!product) notFound();
  const price = getProductPrice(product);
  const selectedVariant = product.variants.find((variant) => variant.id === selectedVariantId);
  const displayBrand = product.brand && !product.brand.includes('"') && !product.brand.includes('s/>') ? product.brand : product.category;

  function addAndGoToCart() {
    if (!product) return;
    if (product.variants.length > 0 && !selectedVariant) return;
    add(product, selectedVariant);
    router.push('/carrinho');
  }

  return <div className="container-ollits py-12 md:py-20"><Link href="/loja" className="text-[10px] font-black uppercase underline">← Voltar para loja</Link><div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14"><ProductGallery images={product.images} name={product.name} /><div className="flex flex-col justify-center"><BrandMark brand={displayBrand} /><h1 className="display mt-3 text-5xl uppercase leading-[.78] md:text-7xl">{product.name}</h1>{product.promotionalPrice !== undefined && <p className="mt-7 text-sm text-black/40 line-through">{product.priceRaw}</p>}<p className="mt-1 text-3xl font-bold">R$ {price.toFixed(2).replace('.', ',')}</p><div className="mt-5 space-y-1 text-[10px] font-bold uppercase tracking-widest text-black/55">{product.sku && <p>SKU: {product.sku}</p>}<p>{product.available ? 'Disponível para envio' : 'Indisponível'}</p></div>{product.variants.length > 0 && <div className="mt-6 border-y border-black/15 py-4"><p className="text-xs font-black uppercase tracking-widest">Escolha uma variação</p><div className="mt-3 flex flex-wrap gap-2">{product.variants.map((variant) => <button key={variant.id} type="button" onClick={() => setSelectedVariantId(variant.id)} aria-pressed={selectedVariantId === variant.id} className={`border px-3 py-2 text-xs transition ${selectedVariantId === variant.id ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-black hover:border-[var(--accent)]'}`}>{variant.name}: {variant.value}</button>)}</div>{!selectedVariant && <p className="mt-3 text-xs font-semibold text-[var(--accent)]">Selecione uma opção para continuar.</p>}</div>}{product.description && <p className="mt-5 max-w-md text-sm leading-relaxed text-black/65">{product.description}</p>}<div className="mt-8 flex flex-wrap items-center gap-3"><button disabled={!product.available || (product.variants.length > 0 && !selectedVariant)} onClick={addAndGoToCart} className="w-full bg-[var(--accent)] px-7 py-4 text-[10px] font-black uppercase tracking-widest text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40 sm:w-fit">{product.available ? 'Comprar agora ↗' : 'Produto indisponível'}</button><TrackedWhatsAppLink href={productWhatsAppUrl(product)} source="product_page" productId={product.id} productName={product.name} className="whatsapp-button inline-flex items-center gap-2 rounded-full px-5 py-4 text-[10px] font-black uppercase tracking-widest" ariaLabel={`Tirar dúvida sobre ${product.name} no WhatsApp`}><WhatsAppMark size={16} /> WhatsApp</TrackedWhatsAppLink></div></div></div><ProductReviews productId={product.id} productName={product.name} /></div>;
}
