'use client';

type WhatsAppClickDetails = {
  source: 'product_card' | 'product_page' | 'floating';
  productId?: string;
  productName?: string;
};

type AnalyticsWindow = Window & {
  dataLayer?: Array<Record<string, unknown>>;
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
  __ollitsPageViewId?: string;
};

function newEventId(event: string) {
  try {
    return `${event.toLowerCase()}-${crypto.randomUUID()}`;
  } catch {
    return `${event.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function cookieValue(name: string) {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Espelha o evento no servidor (Conversions API via /api/meta-events) com o
 * mesmo event_id do navegador, para a Meta deduplicar. Sem token CAPI na
 * Vercel o endpoint responde 204 e nada acontece. Nunca quebra a navegação.
 */
export function mirrorMetaEvent(
  event: string,
  params: Record<string, unknown>,
  eventId: string,
) {
  if (typeof window === 'undefined') return;
  try {
    const payload = JSON.stringify({
      event,
      eventId,
      eventSourceUrl: window.location.href,
      params,
      fbp: cookieValue('_fbp'),
      fbc: cookieValue('_fbc'),
    });
    if (navigator.sendBeacon?.('/api/meta-events', new Blob([payload], { type: 'application/json' }))) {
      return;
    }
    void fetch('/api/meta-events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics nunca pode interromper compra/navegação.
  }
}

export type MetaContent = {
  id: string;
  quantity: number;
  itemPrice: number;
  name?: string;
  category?: string;
};

function roundMoney(value: number) {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
}

/**
 * Envia um evento padrão ao Meta Pixel sem nunca quebrar a navegação/checkout.
 * Se o script do Pixel ainda estiver carregando, tenta de novo por alguns
 * segundos (sem criar um stub de fbq, o que impediria o fbevents.js de carregar).
 */
export function trackMetaEvent(
  event: string,
  params: Record<string, unknown> = {},
  options?: { eventID?: string },
  attempt = 0,
): boolean {
  if (typeof window === 'undefined') return false;
  const eventID = options?.eventID ?? newEventId(event);
  // Espelho servidor uma única vez (não nas tentativas de retry do fbq).
  if (attempt === 0) mirrorMetaEvent(event, params, eventID);
  try {
    const analyticsWindow = window as AnalyticsWindow;
    if (typeof analyticsWindow.fbq === 'function') {
      analyticsWindow.fbq('track', event, params, { eventID });
      return true;
    }
    if (attempt < 10) {
      window.setTimeout(
        () => trackMetaEvent(event, params, { eventID }, attempt + 1),
        500,
      );
      return true;
    }
  } catch {
    // Analytics nunca pode interromper compra/navegação.
  }
  return false;
}

function contentsParams(contents: MetaContent[]) {
  const safeContents = contents.filter((item) => item.id && item.quantity > 0);
  return {
    content_ids: safeContents.map((item) => item.id),
    content_type: 'product',
    contents: safeContents.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      item_price: roundMoney(item.itemPrice),
    })),
    num_items: safeContents.reduce((sum, item) => sum + item.quantity, 0),
    value: roundMoney(safeContents.reduce((sum, item) => sum + item.itemPrice * item.quantity, 0)),
    currency: 'BRL',
  };
}

export function trackMetaViewContent(content: MetaContent) {
  return trackMetaEvent('ViewContent', {
    ...contentsParams([content]),
    ...(content.name ? { content_name: content.name } : {}),
    ...(content.category ? { content_category: content.category } : {}),
  });
}

export function trackMetaAddToCart(content: MetaContent) {
  return trackMetaEvent('AddToCart', {
    ...contentsParams([content]),
    ...(content.name ? { content_name: content.name } : {}),
    ...(content.category ? { content_category: content.category } : {}),
  });
}

export function trackMetaInitiateCheckout(contents: MetaContent[], value?: number) {
  const params = contentsParams(contents);
  return trackMetaEvent('InitiateCheckout', {
    ...params,
    ...(value !== undefined ? { value: roundMoney(value) } : {}),
  });
}

export function trackMetaPurchase(orderId: string, contents: MetaContent[], value: number) {
  return trackMetaEvent(
    'Purchase',
    {
      ...contentsParams(contents),
      value: roundMoney(value),
      currency: 'BRL',
    },
    { eventID: `purchase-${orderId}` },
  );
}

export function trackWhatsAppClick({ source, productId, productName }: WhatsAppClickDetails) {
  if (typeof window === 'undefined') return;

  const analyticsWindow = window as AnalyticsWindow;
  const eventParams = {
    event_source: source,
    ...(productId ? { product_id: productId } : {}),
    ...(productName ? { product_name: productName } : {}),
  };

  try {
    analyticsWindow.gtag?.('event', 'whatsapp_click', {
      event_category: 'engagement',
      event_label: source,
      ...eventParams,
    });

    analyticsWindow.dataLayer?.push({
      event: 'whatsapp_click',
      ...eventParams,
    });
  } catch {
    // Analytics nunca pode interromper a navegação.
  }

  trackMetaEvent('Contact', {
    content_name: 'WhatsApp',
    content_category: 'support',
    ...eventParams,
  });
}
