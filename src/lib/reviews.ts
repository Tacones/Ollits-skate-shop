import { createHash, randomUUID } from 'node:crypto';
import { neon } from '@neondatabase/serverless';

export type StoredReview = {
  id: string;
  productId: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  imageUrl?: string;
};

type PendingOrder = {
  orderId: string;
  reviewToken: string;
};

function getSql() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) throw new Error('REVIEWS_DATABASE_NOT_CONFIGURED');
  return neon(connectionString);
}

let schemaPromise: Promise<unknown> | undefined;

async function ensureSchema() {
  if (!schemaPromise) {
    const sql = getSql();
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS ollits_orders (
          id TEXT PRIMARY KEY,
          provider_order_id TEXT UNIQUE,
          payment_method VARCHAR(20) NOT NULL,
          status VARCHAR(30) NOT NULL DEFAULT 'pending',
          review_token_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          paid_at TIMESTAMPTZ
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS ollits_order_items (
          order_id TEXT NOT NULL REFERENCES ollits_orders(id) ON DELETE CASCADE,
          product_id TEXT NOT NULL,
          PRIMARY KEY (order_id, product_id)
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS ollits_product_reviews (
          id TEXT PRIMARY KEY,
          product_id TEXT NOT NULL,
          order_id TEXT,
          name VARCHAR(80) NOT NULL,
          rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
          comment VARCHAR(1000) NOT NULL,
          image_url TEXT,
          verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE ollits_product_reviews ADD COLUMN IF NOT EXISTS order_id TEXT`;
      await sql`ALTER TABLE ollits_product_reviews ADD COLUMN IF NOT EXISTS image_url TEXT`;
      await sql`ALTER TABLE ollits_product_reviews ADD COLUMN IF NOT EXISTS verified_purchase BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`CREATE UNIQUE INDEX IF NOT EXISTS ollits_reviews_order_product ON ollits_product_reviews(order_id, product_id) WHERE order_id IS NOT NULL`;
    })();
  }
  await schemaPromise;
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

function mapReview(row: Record<string, unknown>): StoredReview {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    name: String(row.name),
    rating: Number(row.rating),
    comment: String(row.comment),
    createdAt: new Date(String(row.created_at)).toISOString(),
    verifiedPurchase: Boolean(row.verified_purchase),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
  };
}

export async function createPendingOrder({ productIds, paymentMethod }: { productIds: string[]; paymentMethod: 'checkout' | 'pix' }): Promise<PendingOrder> {
  await ensureSchema();
  const sql = getSql();
  const orderId = `ollits-${randomUUID()}`;
  const reviewToken = randomUUID();
  await sql`
    INSERT INTO ollits_orders (id, payment_method, status, review_token_hash)
    VALUES (${orderId}, ${paymentMethod}, 'pending', ${hashToken(reviewToken)})
  `;
  for (const productId of [...new Set(productIds)]) {
    await sql`INSERT INTO ollits_order_items (order_id, product_id) VALUES (${orderId}, ${productId})`;
  }
  return { orderId, reviewToken };
}

export async function attachProviderOrder(orderId: string, providerOrderId: string) {
  await ensureSchema();
  const sql = getSql();
  await sql`UPDATE ollits_orders SET provider_order_id = ${providerOrderId} WHERE id = ${orderId}`;
}

export async function markOrderFromMercadoPago(providerOrderId: string, status: string, paymentStatus?: string) {
  await ensureSchema();
  const sql = getSql();
  const paid = ['processed', 'approved', 'paid'].includes((paymentStatus || status).toLowerCase());
  const normalizedStatus = paid ? 'paid' : status.toLowerCase().slice(0, 30) || 'pending';
  await sql`
    UPDATE ollits_orders
    SET status = ${normalizedStatus}, paid_at = CASE WHEN ${paid} THEN COALESCE(paid_at, NOW()) ELSE paid_at END
    WHERE provider_order_id = ${providerOrderId}
  `;
}

export async function listProductReviews(productId: string) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, product_id, name, rating, comment, image_url, created_at, verified_purchase
    FROM ollits_product_reviews
    WHERE product_id = ${productId} AND verified_purchase = TRUE
    ORDER BY created_at DESC
  `;
  return rows.map((row) => mapReview(row as Record<string, unknown>));
}

export async function listFeaturedReviews(limit = 6) {
  await ensureSchema();
  const sql = getSql();
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 12);
  const rows = await sql`
    SELECT id, product_id, name, rating, comment, image_url, created_at, verified_purchase
    FROM ollits_product_reviews
    WHERE verified_purchase = TRUE
    ORDER BY rating DESC, created_at DESC
    LIMIT ${safeLimit}
  `;
  return rows.map((row) => mapReview(row as Record<string, unknown>));
}

export async function listReviewableProducts(orderId: string, reviewToken: string) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT oi.product_id
    FROM ollits_orders o
    JOIN ollits_order_items oi ON oi.order_id = o.id
    WHERE o.id = ${orderId} AND o.review_token_hash = ${hashToken(reviewToken)} AND o.status = 'paid'
    ORDER BY oi.product_id
  `;
  return rows.map((row) => String(row.product_id));
}

export async function createVerifiedProductReview({ orderId, reviewToken, productId, name, rating, comment }: { orderId: string; reviewToken: string; productId: string; name: string; rating: number; comment: string }) {
  await ensureSchema();
  const sql = getSql();
  const eligible = await sql`
    SELECT 1 FROM ollits_orders o
    JOIN ollits_order_items oi ON oi.order_id = o.id
    WHERE o.id = ${orderId} AND o.review_token_hash = ${hashToken(reviewToken)} AND o.status = 'paid' AND oi.product_id = ${productId}
    LIMIT 1
  `;
  if (!eligible.length) throw new Error('REVIEW_PURCHASE_NOT_VERIFIED');
  const id = randomUUID();
  try {
    const rows = await sql`
      INSERT INTO ollits_product_reviews (id, product_id, order_id, name, rating, comment, image_url, verified_purchase)
      VALUES (${id}, ${productId}, ${orderId}, ${name}, ${rating}, ${comment}, NULL, TRUE)
      RETURNING id, product_id, name, rating, comment, image_url, created_at, verified_purchase
    `;
    return mapReview(rows[0] as Record<string, unknown>);
  } catch (error) {
    if (error instanceof Error && /unique/i.test(error.message)) throw new Error('REVIEW_ALREADY_SUBMITTED');
    throw error;
  }
}
