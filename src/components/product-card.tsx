'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/data/products';
import { defaultVariants, formatBRL, productPrice } from '@/lib/money';
import { productWhatsAppUrl } from '@/lib/whatsapp';
import { ResilientImage } from './resilient-image';
import { BrandMark } from './brand-mark';
import { WhatsAppMark } from './whatsapp-mark';
import { PixMark } from './pix-mark';
import { TrackedWhatsAppLink } from './tracked-whatsapp-link';
import { useCart } from './cart-provider';

export function ProductCard({ product, badge }: { product: Product; badge?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const price = productPrice(product);
  const image = product.images[0];
  const displayBrand = product.brand;
  const installment = Math.ceil((price * 100) / 6) / 100;

  function addToCart() {
    add(product, defaultVariants(product));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article className="card-hover product-card-3d group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white">
      <Link href={`/produto/${product.id}`} className="block">
        <div className="product-card-stage relative flex aspect-square items-center justify-center overflow-hidden bg-white">
          {image ? (
            <ResilientImage src={image.src} alt={image.alt || product.name} fill sizes="(max-width:640px) 46vw, (max-width:1024px) 30vw, 240px" quality={90} className="product-card-image object-contain" />
          ) : (
            <div className="px-6 text-center text-[10px] font-bold uppercase tracking-widest text-black/40">Imagem indisponível</div>
          )}
          {badge ? (
            <span className="absolute left-3 top-3 rounded-full bg-[#171614] px-2 py-0.5 text-[10px] font-bold text-white">{badge}</span>
          ) : product.discountPercent ? (
            <span className="absolute left-3 top-3 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-white">{product.discountPercent}% OFF</span>
          ) : null}
        </div>
        <div className="px-2.5 pb-1 pt-2">
          {displayBrand ? <BrandMark brand={displayBrand} /> : null}
          <h3 className="product-name mt-1 min-h-8 text-[13px]">{product.name}</h3>
          {product.variants.length > 0 ? <p className="mt-0.5 truncate text-[10px] font-semibold text-black/50">{Array.from(new Set(product.variants.filter((v) => v.available).map((v) => v.value))).slice(0, 6).join(' · ')}{product.variants.length > 6 ? ' …' : ''}</p> : null}
          {product.promotionalPrice !== undefined ? <p className="mt-1.5 text-[11px] leading-none text-black/40 line-through">de {formatBRL(product.price)}</p> : null}
          <p className="mt-1 flex items-center gap-1 text-base font-black leading-none">{formatBRL(price)} <PixMark /> <span className="text-xs font-bold text-black/50">no Pix</span></p>
          <p className="mt-1 truncate text-[11px] leading-none text-black/55">ou até 6x de {formatBRL(installment)} no cartão</p>
          {product.stock !== undefined ? (
            <p className="mt-1.5 text-[9px] font-bold uppercase tracking-widest text-black/55">{product.stock > 0 ? `${product.stock} disponíveis` : 'Indisponível'}</p>
          ) : !product.available ? (
            <p className="mt-1.5 text-[9px] font-bold uppercase tracking-widest text-black/55">Indisponível</p>
          ) : null}
        </div>
      </Link>
      <div className="mt-auto flex items-stretch gap-1.5 px-2.5 pb-2.5 pt-1.5">
        <button
          type="button"
          onClick={addToCart}
          disabled={!product.available}
          className="btn-primary min-w-0 flex-1 px-2 py-2 text-xs disabled:cursor-not-allowed disabled:bg-black/30 disabled:text-white"
          aria-label={`Adicionar ${product.name} à sacola`}
        >
          {added ? 'Adicionado ✓' : product.available ? 'Adicionar' : 'Indisponível'}
        </button>
        <TrackedWhatsAppLink href={productWhatsAppUrl(product)} source="product_card" productId={product.id} productName={product.name} className="whatsapp-button inline-flex w-9 shrink-0 items-center justify-center rounded-full" ariaLabel={`Tirar dúvida sobre ${product.name} no WhatsApp`}>
          <WhatsAppMark size={16} />
        </TrackedWhatsAppLink>
      </div>
    </article>
  );
}
