import { NextResponse } from 'next/server';
import { products } from '@/data/catalog';
import { listReviewableProducts } from '@/lib/reviews';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const orderId = params.get('orderId')?.trim() || '';
  const reviewToken = params.get('reviewToken')?.trim() || '';
  if (!orderId || !reviewToken) return NextResponse.json({ error: 'Link de avaliação inválido.' }, { status: 400 });
  try {
    const productIds = await listReviewableProducts(orderId, reviewToken);
    return NextResponse.json({ products: productIds.map((id) => products.find((product) => product.id === id)).filter(Boolean).map((product) => ({ id: product!.id, name: product!.name })) });
  } catch (error) {
    const notConfigured = error instanceof Error && error.message === 'REVIEWS_DATABASE_NOT_CONFIGURED';
    return NextResponse.json({ error: notConfigured ? 'As avaliações ainda estão sendo configuradas.' : 'Não foi possível validar este pedido.' }, { status: notConfigured ? 503 : 500 });
  }
}
