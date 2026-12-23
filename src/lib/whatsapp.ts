import type { Product } from '@/data/catalog-schema';

const SUPPLIER_WHATSAPP_NUMBER = '5511944037621';
const envNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '');
// Nunca usar o número do fornecedor, mesmo se a variável de ambiente estiver errada.
const configuredNumber = envNumber && envNumber !== SUPPLIER_WHATSAPP_NUMBER ? envNumber : '5511915493316';

export function whatsappUrl(message = 'Olá, Ollits! Preciso de ajuda para escolher um produto para meu setup.') {
  return `https://wa.me/${configuredNumber}?text=${encodeURIComponent(message)}`;
}

export function productWhatsAppUrl(product: Product) {
  const message = `Olá, Ollits! Tenho uma dúvida sobre o produto: ${product.name}${product.sku ? ` (SKU ${product.sku})` : ''}.`;
  return whatsappUrl(message);
}

export const hasConfiguredWhatsAppNumber = Boolean(configuredNumber);
