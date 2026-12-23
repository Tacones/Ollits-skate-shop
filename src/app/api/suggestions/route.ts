import { NextResponse } from 'next/server';
import { products } from '@/data/catalog';
import { completeTheSetup } from '@/lib/parents';
import type { Product } from '@/data/catalog-schema';

export const runtime = 'nodejs';

/**
 * Sugestões calmas para a sacola ("para acompanhar"), a partir dos
 * itens reais já na sacola. Sem pop-up e sem inventar produto.
 */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get('ids') || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 20);
  const inCart = new Set(ids);
  const suggestions: Product[] = [];
  for (const id of ids) {
    const product = products.find((item) => item.id === id);
    if (!product) continue;
    for (const related of completeTheSetup(product, 4)) {
      if (!inCart.has(related.id) && !suggestions.some((item) => item.id === related.id)) {
        suggestions.push(related);
      }
    }
    if (suggestions.length >= 3) break;
  }
  return NextResponse.json({ products: suggestions.slice(0, 3) });
}
