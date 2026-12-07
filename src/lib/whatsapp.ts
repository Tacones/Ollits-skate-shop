import type { Product } from '@/data/catalog-schema';

const configuredNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '') || '5511915493316';

export function whatsappUrl(message = 'Olá, Ollits! Preciso de ajuda para escolher um produto para meu setup.') {
  return `https://wa.me/${configuredNumber}?text=${encodeURIComponent(message)}`;
}

export function productWhatsAppUrl(product: Product) {
  const message = `Olá, Ollits! Tenho uma dúvida sobre o produto: ${product.name}${product.sku ? ` (SKU ${product.sku})` : ''}.`;
  return whatsappUrl(message);
}

export const hasConfiguredWhatsAppNumber = Boolean(configuredNumber);
