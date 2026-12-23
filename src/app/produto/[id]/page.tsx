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
import { formatBRL as formatCents, isValidCep, quoteShipping } from '@/lib/checkout-pricing';
import { getProductPrice as priceOf } from '@/data/catalog';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const product = products.find((item) => item.id === id); const { add } = useCart();
  const [selectedVariantIds, setSelectedVariantIds] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [cep, setCep] = useState('');
  const groups = useMemo(() => Array.from(new Set((product?.variants ?? []).map((variant) => variant.name))), [product]);
  if (!product) { notFound(); return null; }
  const currentProduct = product;
  const price = getProductPrice(product);
  const selectedVariants = groups.map((group) => product.variants.find((variant) => variant.name === group && variant.id === selectedVariantIds[group])).filter((variant): variant is ProductVariant => Boolean(variant));
  const ready = selectedVariants.length === groups.length;
  const maxQuantity = currentProduct.stock && currentProduct.stock > 0 ? currentProduct.stock : 99;
  const displayBrand = product.brand && !product.brand.includes('"') && !product.brand.includes('s/>') ? product.brand : product.category;
  const shippingQuote = isValidCep(cep) ? quoteShipping(cep, Math.round(price * quantity * 100)) : null;
  const installment = Math.ceil((price * 100) / 6) / 100;
  const specEntries = Object.entries(product.specifications).filter(([, value]) => value && value.length < 220).slice(0, 8);
  function addAndGoToCart() { if (!currentProduct.available || (currentProduct.variants.length > 0 && !ready)) return; add(currentProduct, selectedVariants, quantity); router.push('/carrinho'); }

  return <div className="container-ollits py-12 md:py-20"><nav aria-label="Você está aqui" className="text-[13px] text-black/55"><Link href="/" className="underline underline-offset-4">Início</Link> <span aria-hidden>›</span> <Link href="/loja" className="underline underline-offset-4">Loja</Link> <span aria-hidden>›</span> <span className="font-semibold text-black">{product.category}</span></nav><div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14"><ProductGallery images={product.images} name={product.name} /><div className="flex flex-col justify-center"><BrandMark brand={displayBrand} /><h1 className="mt-3 text-3xl font-black leading-tight md:text-4xl">{product.name}</h1>{product.promotionalPrice !== undefined && <p className="mt-5 text-sm text-black/40 line-through">de {formatBRL(product.price)}{product.discountPercent ? ` · ${product.discountPercent}% OFF` : ''}</p>}<p className="mt-1 text-3xl font-black">{formatBRL(price)} <span className="text-sm font-bold text-black/50">no Pix</span></p><p className="mt-1 text-sm text-black/60">ou até 6x de {formatBRL(installment)} no cartão · frete grátis acima de R$ 299</p><div className="mt-5 space-y-1 text-[10px] font-bold uppercase tracking-widest text-black/55">{product.sku && <p>SKU: {product.sku}</p>}<p>{product.available ? 'Disponível para envio' : 'Indisponível'}</p></div>{groups.length > 0 && <div className="mt-6 space-y-5 border-y border-black/15 py-4"><p className="text-sm font-black">Escolha o tamanho/opção</p><p className="text-xs text-black/55">Nada vem pré-selecionado: escolha para não errar o tamanho.</p>{groups.map((group) => <div key={group}><p className="text-[10px] font-bold uppercase tracking-widest text-black/55">{group}</p><div className="mt-2 flex flex-wrap gap-2">{product.variants.filter((variant) => variant.name === group).map((variant) => <button key={variant.id} type="button" disabled={!variant.available} onClick={() => setSelectedVariantIds((current) => ({ ...current, [group]: variant.id }))} aria-pressed={selectedVariantIds[group] === variant.id} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${selectedVariantIds[group] === variant.id ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-black/30 bg-white hover:border-black'} disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through`}>{variant.value}</button>)}</div></div>)}{!ready && <p className="text-xs font-semibold text-[var(--accent)]">Selecione uma opção em cada grupo para continuar.</p>}</div>}{product.description && <p className="mt-5 max-w-md text-sm leading-relaxed text-black/65">{product.description}</p>}
<div className="mt-6 border border-black bg-white p-5" aria-label="Guia rápido para pais">
<p className="eyebrow text-[var(--accent)]">Guia rápido para pais</p>
<dl className="mt-3 space-y-3 text-sm leading-relaxed text-black/70">
<div><dt className="font-black text-black">Para quem é</dt><dd>{productGuidance(product).forWho}</dd></div>
<div><dt className="font-black text-black">Vem montado?</dt><dd>{productGuidance(product).assembled}</dd></div>
<div><dt className="font-black text-black">O que falta?</dt><dd>{productGuidance(product).missing}</dd></div>
<div><dt className="font-black text-black">Troca de tamanho</dt><dd>Errou o tamanho? Fale no WhatsApp que orientamos a troca conforme nossa política. Frete grátis acima de R$ 299, Pix e até 6x.</dd></div>
</dl>
<Link href="/guia" className="mt-4 inline-block text-[10px] font-black uppercase underline underline-offset-4">Ver guia de tamanho por idade ↗</Link>
</div><div className="mt-5 rounded-2xl border border-black/10 bg-white p-5">
<p className="text-sm font-black">O que vem / o que falta</p>
<ul className="mt-3 space-y-2 text-sm leading-relaxed text-black/70">
<li>✓ {productGuidance(product).assembled}</li>
<li>• {productGuidance(product).missing}</li>
</ul>
{specEntries.length > 0 && <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-black/10 pt-4 text-sm sm:grid-cols-2">{specEntries.map(([key, value]) => <div key={key} className="flex justify-between gap-3"><dt className="font-bold text-black/55">{key}</dt><dd className="text-right">{value}</dd></div>)}</dl>}
</div>
<div className="mt-5 rounded-2xl border border-black/10 bg-white p-5">
<label className="grid gap-2 text-sm font-black">Calcular frete e prazo
<span className="flex gap-2"><input inputMode="numeric" autoComplete="postal-code" placeholder="Seu CEP (00000-000)" value={cep} onChange={(event) => setCep(event.target.value)} className="min-w-0 flex-1 rounded-full border border-black/25 px-4 py-2.5 text-sm font-normal outline-none focus:border-[var(--accent)]" /></span>
</label>
{cep && !isValidCep(cep) ? <p className="mt-2 text-xs text-black/55">Digite os 8 números do CEP para ver o frete.</p> : null}
{shippingQuote ? <p className="mt-2 text-sm"><strong>{shippingQuote.free ? 'Frete grátis' : `Frete ${formatCents(shippingQuote.cents)}`}</strong> · {shippingQuote.label} · {shippingQuote.estimate}</p> : null}
</div>
<div className="mt-7 flex items-center justify-between rounded-full border border-black/20 bg-white p-2 sm:max-w-[260px]"><span className="px-2 text-[10px] font-black uppercase tracking-widest">Quantidade</span><div className="flex items-center"><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-9 w-9 border border-black text-lg" aria-label="Diminuir quantidade">−</button><span className="grid h-9 w-10 place-items-center text-sm font-black" aria-live="polite">{quantity}</span><button type="button" onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))} className="h-9 w-9 border border-black text-lg" aria-label="Aumentar quantidade">+</button></div></div><div className="mt-8 flex flex-wrap items-center gap-3"><button disabled={!product.available || (groups.length > 0 && !ready)} onClick={addAndGoToCart} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40 sm:w-fit">{product.available ? (groups.length > 0 && !ready ? 'Escolha o tamanho acima' : 'Comprar agora') : 'Produto indisponível'}</button><TrackedWhatsAppLink href={productWhatsAppUrl(product)} source="product_page" productId={product.id} productName={product.name} className="whatsapp-button inline-flex items-center gap-2 rounded-full px-5 py-4 text-[10px] font-black uppercase tracking-widest" ariaLabel={`Tirar dúvida sobre ${product.name} no WhatsApp`}><WhatsAppMark size={16} /> WhatsApp</TrackedWhatsAppLink></div><p className="mt-4 text-[13px] leading-relaxed text-black/60">Compra segura com Pix ou cartão · troca de tamanho em até 7 dias conforme a política · ajuda no WhatsApp antes de comprar.</p></div></div>{completeTheSetup(product).length > 0 && <section className="mt-14" aria-labelledby="para-acompanhar-title"><h2 id="para-acompanhar-title" className="display text-4xl uppercase leading-[.85] md:text-6xl">Para acompanhar</h2><p className="mt-3 max-w-xl text-sm text-black/60">Itens reais da loja que combinam com este produto — para não faltar nada quando a caixa abrir.</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{completeTheSetup(product).map((related) => <article key={related.id} className="border border-black bg-white p-4"><Link href={`/produto/${related.id}`} className="block"><p className="text-[10px] font-black uppercase tracking-widest text-black/45">{related.category}</p><h3 className="product-name mt-2 min-h-10">{related.name}</h3><p className="mt-2 text-sm font-black">{formatBRL(priceOf(related))}</p></Link><button type="button" onClick={() => add(related, defaultVariants(related))} className="mt-4 w-full bg-black px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--accent)]">Adicionar à sacola</button></article>)}</div></section>}
<ProductReviews productId={product.id} productName={product.name} /></div>;
}
