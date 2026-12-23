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
import type { ProductVariant } from '@/data/catalog-schema';
import { useMemo, useState } from 'react';
import { completeTheSetup, defaultVariants, formatBRL, productGuidance } from '@/lib/parents';
import { getProductPrice as priceOf } from '@/data/catalog';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const product = products.find((item) => item.id === id); const { add } = useCart();
  const [selectedVariantIds, setSelectedVariantIds] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const groups = useMemo(() => Array.from(new Set((product?.variants ?? []).map((variant) => variant.name))), [product]);
  if (!product) { notFound(); return null; }
  const currentProduct = product;
  const price = getProductPrice(product);
  const selectedVariants = groups.map((group) => product.variants.find((variant) => variant.name === group && variant.id === selectedVariantIds[group])).filter((variant): variant is ProductVariant => Boolean(variant));
  const ready = selectedVariants.length === groups.length;
  const maxQuantity = currentProduct.stock && currentProduct.stock > 0 ? currentProduct.stock : 99;
  const displayBrand = product.brand && !product.brand.includes('"') && !product.brand.includes('s/>') ? product.brand : product.category;
  function addAndGoToCart() { if (!currentProduct.available || (currentProduct.variants.length > 0 && !ready)) return; add(currentProduct, selectedVariants, quantity); router.push('/carrinho'); }

  return <div className="container-ollits py-12 md:py-20"><Link href="/loja" className="text-[10px] font-black uppercase underline">← Voltar para loja</Link><div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14"><ProductGallery images={product.images} name={product.name} /><div className="flex flex-col justify-center"><BrandMark brand={displayBrand} /><h1 className="display mt-3 text-5xl uppercase leading-[.78] md:text-7xl">{product.name}</h1>{product.promotionalPrice !== undefined && <p className="mt-7 text-sm text-black/40 line-through">{product.priceRaw}</p>}<p className="mt-1 text-3xl font-bold">R$ {price.toFixed(2).replace('.', ',')}</p><div className="mt-5 space-y-1 text-[10px] font-bold uppercase tracking-widest text-black/55">{product.sku && <p>SKU: {product.sku}</p>}<p>{product.available ? 'Disponível para envio' : 'Indisponível'}</p></div>{groups.length > 0 && <div className="mt-6 space-y-5 border-y border-black/15 py-4"><p className="text-xs font-black uppercase tracking-widest">Escolha suas opções</p>{groups.map((group) => <div key={group}><p className="text-[10px] font-bold uppercase tracking-widest text-black/55">{group}</p><div className="mt-2 flex flex-wrap gap-2">{product.variants.filter((variant) => variant.name === group).map((variant) => <button key={variant.id} type="button" disabled={!variant.available} onClick={() => setSelectedVariantIds((current) => ({ ...current, [group]: variant.id }))} aria-pressed={selectedVariantIds[group] === variant.id} className={`border px-3 py-2 text-xs transition ${selectedVariantIds[group] === variant.id ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-black hover:border-[var(--accent)]'} disabled:cursor-not-allowed disabled:opacity-40`}>{variant.value}</button>)}</div></div>)}{!ready && <p className="text-xs font-semibold text-[var(--accent)]">Selecione uma opção em cada grupo para continuar.</p>}</div>}{product.description && <p className="mt-5 max-w-md text-sm leading-relaxed text-black/65">{product.description}</p>}
<div className="mt-6 border border-black bg-white p-5" aria-label="Guia rápido para pais">
<p className="eyebrow text-[var(--accent)]">Guia rápido para pais</p>
<dl className="mt-3 space-y-3 text-sm leading-relaxed text-black/70">
<div><dt className="font-black text-black">Para quem é</dt><dd>{productGuidance(product).forWho}</dd></div>
<div><dt className="font-black text-black">Vem montado?</dt><dd>{productGuidance(product).assembled}</dd></div>
<div><dt className="font-black text-black">O que falta?</dt><dd>{productGuidance(product).missing}</dd></div>
<div><dt className="font-black text-black">Troca de tamanho</dt><dd>Errou o tamanho? Fale no WhatsApp que orientamos a troca conforme nossa política. Frete grátis acima de R$ 299, Pix e até 6x.</dd></div>
</dl>
<Link href="/guia" className="mt-4 inline-block text-[10px] font-black uppercase underline underline-offset-4">Ver guia de tamanho por idade ↗</Link>
</div><div className="mt-7 flex items-center justify-between border border-black bg-white p-2 sm:max-w-[220px]"><span className="px-2 text-[10px] font-black uppercase tracking-widest">Quantidade</span><div className="flex items-center"><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-9 w-9 border border-black text-lg" aria-label="Diminuir quantidade">−</button><span className="grid h-9 w-10 place-items-center text-sm font-black" aria-live="polite">{quantity}</span><button type="button" onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))} className="h-9 w-9 border border-black text-lg" aria-label="Aumentar quantidade">+</button></div></div><div className="mt-8 flex flex-wrap items-center gap-3"><button disabled={!product.available || (groups.length > 0 && !ready)} onClick={addAndGoToCart} className="w-full bg-[var(--accent)] px-7 py-4 text-[10px] font-black uppercase tracking-widest text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40 sm:w-fit">{product.available ? 'Comprar agora ↗' : 'Produto indisponível'}</button><TrackedWhatsAppLink href={productWhatsAppUrl(product)} source="product_page" productId={product.id} productName={product.name} className="whatsapp-button inline-flex items-center gap-2 rounded-full px-5 py-4 text-[10px] font-black uppercase tracking-widest" ariaLabel={`Tirar dúvida sobre ${product.name} no WhatsApp`}><WhatsAppMark size={16} /> WhatsApp</TrackedWhatsAppLink></div></div></div>{completeTheSetup(product).length > 0 && <section className="mt-14" aria-labelledby="para-acompanhar-title"><h2 id="para-acompanhar-title" className="display text-4xl uppercase leading-[.85] md:text-6xl">Para acompanhar</h2><p className="mt-3 max-w-xl text-sm text-black/60">Itens reais da loja que combinam com este produto — para não faltar nada quando a caixa abrir.</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{completeTheSetup(product).map((related) => <article key={related.id} className="border border-black bg-white p-4"><Link href={`/produto/${related.id}`} className="block"><p className="text-[10px] font-black uppercase tracking-widest text-black/45">{related.category}</p><h3 className="product-name mt-2 min-h-10">{related.name}</h3><p className="mt-2 text-sm font-black">{formatBRL(priceOf(related))}</p></Link><button type="button" onClick={() => add(related, defaultVariants(related))} className="mt-4 w-full bg-black px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--accent)]">Adicionar à sacola</button></article>)}</div></section>}
<ProductReviews productId={product.id} productName={product.name} /></div>;
}
