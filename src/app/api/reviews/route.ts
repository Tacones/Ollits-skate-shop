import { NextResponse } from 'next/server';
import { products } from '@/data/catalog';
import { createVerifiedProductReview, listProductReviews } from '@/lib/reviews';

export const runtime = 'nodejs';

function productExists(productId: string) {
  return products.some((product) => product.id === productId);
}

function databaseError(error: unknown) {
  return error instanceof Error && error.message === 'REVIEWS_DATABASE_NOT_CONFIGURED';
}

export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get('productId')?.trim() || '';
  if (!productId || !productExists(productId)) return NextResponse.json({ error: 'Produto inválido.' }, { status: 400 });
  try {
    return NextResponse.json({ reviews: await listProductReviews(productId) });
  } catch (error) {
    console.error('Could not list product reviews:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: databaseError(error) ? 'As avaliações ainda estão sendo configuradas.' : 'Não foi possível carregar as avaliações.' }, { status: databaseError(error) ? 503 : 500 });
  }
}

export async function POST(request: Request) {
  let body: { orderId?: string; reviewToken?: string; productId?: string; name?: string; rating?: number; comment?: string };
  try { body = await request.json() as typeof body; } catch { return NextResponse.json({ error: 'Dados da avaliação inválidos.' }, { status: 400 }); }
  const orderId = body.orderId?.trim() || '';
  const reviewToken = body.reviewToken?.trim() || '';
  const productId = body.productId?.trim() || '';
  const name = body.name?.trim() || '';
  const comment = body.comment?.trim() || '';
  const rating = Number(body.rating);
  if (!orderId || !reviewToken || !productId || !productExists(productId) || name.length < 2 || name.length > 80 || comment.length < 3 || comment.length > 1000 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Informe os dados da avaliação e use o link recebido após uma compra aprovada.' }, { status: 400 });
  }
  try {
    const review = await createVerifiedProductReview({ orderId, reviewToken, productId, name, rating, comment });
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    if (message === 'REVIEW_PURCHASE_NOT_VERIFIED') return NextResponse.json({ error: 'A avaliação só fica disponível após a confirmação do pagamento.' }, { status: 403 });
    if (message === 'REVIEW_ALREADY_SUBMITTED') return NextResponse.json({ error: 'Você já avaliou este produto neste pedido.' }, { status: 409 });
    console.error('Could not create verified product review:', message);
    return NextResponse.json({ error: databaseError(error) ? 'As avaliações ainda estão sendo configuradas.' : 'Não foi possível publicar sua avaliação.' }, { status: databaseError(error) ? 503 : 500 });
  }
}
