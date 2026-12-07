import type { Product } from '@/data/catalog-schema';

const configuredNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '');

export function productWhatsAppUrl(product: Product) {
  const message = `Olá, Ollits! Tenho uma dúvida sobre o produto: ${product.name}${product.sku ? ` (SKU ${product.sku})` : ''}.`;
  const baseUrl = configuredNumber ? `https://wa.me/${configuredNumber}` : 'https://wa.me/';
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export const hasConfiguredWhatsAppNumber = Boolean(configuredNumber);
