'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from '@/components/cart-provider';
import { mirrorMetaEvent, trackMetaEvent, trackMetaInitiateCheckout } from '@/lib/analytics';
import { productPrice } from '@/lib/money';

/** PageView nas trocas de rota (o PageView inicial sai no script do Pixel). */
export function MetaRouteTracker() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      // PageView inicial já saiu no script inline; espelha no servidor
      // (CAPI) com o mesmo event_id para deduplicação na Meta.
      const pageViewId = (window as Window & { __ollitsPageViewId?: string })
        .__ollitsPageViewId;
      if (pageViewId) mirrorMetaEvent('PageView', {}, pageViewId);
      return;
    }
    trackMetaEvent('PageView');
  }, [pathname]);

  return null;
}

/**
 * InitiateCheckout ao abrir a sacola/checkout com itens.
 * Deduplicado por assinatura do carrinho na sessão: revisitar a mesma
 * sacola não infla o evento; mudar os itens gera um novo.
 */
export function MetaCheckoutTracker() {
  const pathname = usePathname();
  const { lines, total } = useCart();

  useEffect(() => {
    if (pathname !== '/carrinho' || lines.length === 0) return;
    const signature = lines
      .map(({ product, quantity }) => `${product.id}:${quantity}`)
      .sort()
      .join('|');
    try {
      if (window.sessionStorage.getItem('ollits-meta-initiate-checkout') === signature) return;
      window.sessionStorage.setItem('ollits-meta-initiate-checkout', signature);
    } catch {
      // Sem sessionStorage, segue e dispara uma vez por montagem.
    }
    trackMetaInitiateCheckout(
      lines.map(({ product, quantity }) => ({
        id: product.id,
        quantity,
        itemPrice: productPrice(product),
        name: product.name,
        category: product.category,
      })),
      total,
    );
  }, [pathname, lines, total]);

  return null;
}
