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
};

export function trackWhatsAppClick({ source, productId, productName }: WhatsAppClickDetails) {
  if (typeof window === 'undefined') return;

  const analyticsWindow = window as AnalyticsWindow;
  const eventParams = {
    event_source: source,
    ...(productId ? { product_id: productId } : {}),
    ...(productName ? { product_name: productName } : {}),
  };

  analyticsWindow.gtag?.('event', 'whatsapp_click', {
    event_category: 'engagement',
    event_label: source,
    ...eventParams,
  });

  analyticsWindow.dataLayer?.push({
    event: 'whatsapp_click',
    ...eventParams,
  });

  analyticsWindow.fbq?.('track', 'Contact', {
    content_name: 'WhatsApp',
    content_category: 'support',
    ...eventParams,
  });
}
