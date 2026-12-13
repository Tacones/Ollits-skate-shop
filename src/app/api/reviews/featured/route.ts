import { NextResponse } from 'next/server';
import { products } from '@/data/catalog';
import { listFeaturedReviews } from '@/lib/reviews';

export const runtime = 'nodejs';

function databaseError(error: unknown) {
  return error instanceof Error && error.message === 'REVIEWS_DATABASE_NOT_CONFIGURED';
}

function safeImageUrl(value?: string) {
  if (!value) return undefined;
  if (value.startsWith('/') || value.startsWith('https://')) return value;
  return undefined;
}

export async function GET() {
  try {
    const reviews = await listFeaturedReviews(6);
    const result = reviews.flatMap((review) => {
      const product = products.find((candidate) => candidate.id === review.productId);
      if (!product) return [];
      return [{
        id: review.id,
        productId: review.productId,
        productName: product.name,
        productImage: product.images[0]?.src,
        name: review.name,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        imageUrl: safeImageUrl(review.imageUrl),
      }];
    });
    return NextResponse.json({ reviews: result });
  } catch (error) {
    if (databaseError(error)) return NextResponse.json({ reviews: [] });
    console.error('Could not list featured reviews:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ reviews: [] });
  }
}
