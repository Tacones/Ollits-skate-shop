import { createHash, createHmac, randomUUID } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import type { CustomerDetails } from '@/lib/customer-details';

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

export type OrderItemInput = {
  productId: string;
  productName: string;
  quantity: number;
  variantLabel?: string;
  unitPriceCents: number;
};

export type OrderTotals = {
  subtotalCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
  coupon?: string | null;
};

export type OrderDetails = {
  id: string;
  providerOrderId: string | null;
  paymentMethod: string;
  status: string;
  fulfillmentStatus: string;
  customer: CustomerDetails | null;
  subtotalCents: number | null;
  shippingCents: number | null;
  discountCents: number | null;
  totalCents: number | null;
  coupon: string | null;
  trackingCode: string | null;
  trackingCarrier: string | null;
  trackingUrl: string | null;
  createdAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  items: Array<{ productId: string; productName: string | null; quantity: number; variantLabel: string | null; unitPriceCents: number | null }>;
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
      const orderColumns = [
        'customer_name TEXT', 'customer_email TEXT', 'customer_phone TEXT',
        'address_cep TEXT', 'address_street TEXT', 'address_number TEXT',
        'address_complement TEXT', 'address_district TEXT', 'address_city TEXT',
        'address_state TEXT', 'subtotal_cents INTEGER', 'shipping_cents INTEGER',
        'discount_cents INTEGER', 'total_cents INTEGER', 'coupon TEXT',
        "fulfillment_status VARCHAR(30) NOT NULL DEFAULT 'preparing'",
        'tracking_code TEXT', 'tracking_carrier TEXT', 'tracking_url TEXT',
        'shipped_at TIMESTAMPTZ', 'delivered_at TIMESTAMPTZ',
        'confirmation_email_sent_at TIMESTAMPTZ', 'confirmation_email_status TEXT',
        'updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()',
      ];
      for (const column of orderColumns) {
        await sql.query(`ALTER TABLE ollits_orders ADD COLUMN IF NOT EXISTS ${column}`);
      }
      const itemColumns = [
        'product_name TEXT', 'quantity INTEGER NOT NULL DEFAULT 1',
        'variant_label TEXT', 'unit_price_cents INTEGER',
      ];
      for (const column of itemColumns) {
        await sql.query(`ALTER TABLE ollits_order_items ADD COLUMN IF NOT EXISTS ${column}`);
      }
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

/**
 * Token de acompanhamento derivável no servidor (HMAC do id do pedido).
 * Permite montar o link do e-mail de confirmação no webhook sem guardar o
 * token em texto puro no banco. Sem segredo configurado, volta null e o
 * pedido usa token aleatório (e-mail com link fica indisponível p/ ele).
 */
export function deriveOrderToken(orderId: string): string | null {
  const secret = process.env.ORDER_TOKEN_SECRET || process.env.MERCADOPAGO_WEBHOOK_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  return createHmac('sha256', secret).update(`ollits-order:${orderId}`).digest('base64url');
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

export async function createPendingOrder({ productIds, paymentMethod, customer, items, totals }: {
  productIds: string[];
  paymentMethod: 'checkout' | 'pix';
  customer?: CustomerDetails;
  items?: OrderItemInput[];
  totals?: OrderTotals;
}): Promise<PendingOrder> {
  await ensureSchema();
  const sql = getSql();
  const orderId = `ollits-${randomUUID()}`;
  const reviewToken = deriveOrderToken(orderId) || randomUUID();
  await sql`
    INSERT INTO ollits_orders (
      id, payment_method, status, review_token_hash,
      customer_name, customer_email, customer_phone,
      address_cep, address_street, address_number, address_complement,
      address_district, address_city, address_state,
      subtotal_cents, shipping_cents, discount_cents, total_cents, coupon
    ) VALUES (
      ${orderId}, ${paymentMethod}, 'pending', ${hashToken(reviewToken)},
      ${customer?.name ?? null}, ${customer?.email ?? null}, ${customer?.whatsapp ?? null},
      ${customer?.cep ?? null}, ${customer?.street ?? null}, ${customer?.number ?? null},
      ${customer?.complement ?? null}, ${customer?.district ?? null},
      ${customer?.city ?? null}, ${customer?.state ?? null},
      ${totals?.subtotalCents ?? null}, ${totals?.shippingCents ?? null},
      ${totals?.discountCents ?? null}, ${totals?.totalCents ?? null}, ${totals?.coupon ?? null}
    )
  `;
  const orderItems: OrderItemInput[] = items?.length
    ? items
    : [...new Set(productIds)].map((productId) => ({ productId, productName: productId, quantity: 1, unitPriceCents: 0 }));
  for (const item of orderItems) {
    await sql`
      INSERT INTO ollits_order_items (order_id, product_id, product_name, quantity, variant_label, unit_price_cents)
      VALUES (${orderId}, ${item.productId}, ${item.productName}, ${item.quantity}, ${item.variantLabel ?? null}, ${item.unitPriceCents})
      ON CONFLICT (order_id, product_id) DO UPDATE SET
        product_name = EXCLUDED.product_name,
        quantity = ollits_order_items.quantity + EXCLUDED.quantity,
        variant_label = COALESCE(NULLIF(ollits_order_items.variant_label, ''), EXCLUDED.variant_label),
        unit_price_cents = EXCLUDED.unit_price_cents
    `;
  }
  return { orderId, reviewToken };
}

export async function attachProviderOrder(orderId: string, providerOrderId: string) {
  await ensureSchema();
  const sql = getSql();
  await sql`UPDATE ollits_orders SET provider_order_id = ${providerOrderId} WHERE id = ${orderId}`;
}

export async function markOrderFromMercadoPago(providerOrderId: string, status: string, paymentStatus?: string, externalReference?: string): Promise<{ orderId: string; paid: boolean } | null> {
  await ensureSchema();
  const sql = getSql();
  const paid = ['processed', 'approved', 'paid'].includes((paymentStatus || status).toLowerCase());
  const normalizedStatus = paid ? 'paid' : status.toLowerCase().slice(0, 30) || 'pending';
  const rows = await sql`
    UPDATE ollits_orders
    SET status = CASE WHEN status = 'paid' THEN 'paid' ELSE ${normalizedStatus} END,
        paid_at = CASE WHEN ${paid} THEN COALESCE(paid_at, NOW()) ELSE paid_at END,
        provider_order_id = COALESCE(provider_order_id, ${providerOrderId}),
        updated_at = NOW()
    WHERE provider_order_id = ${providerOrderId} OR id = ${externalReference ?? ''}
    RETURNING id, status
  `;
  if (!rows.length) return null;
  const row = rows[0] as Record<string, unknown>;
  return { orderId: String(row.id), paid: String(row.status) === 'paid' };
}

/** Pedido completo por id (uso interno: e-mail de confirmação). */
export async function getOrderById(orderId: string): Promise<OrderDetails | null> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT * FROM ollits_orders WHERE id = ${orderId} LIMIT 1`;
  if (!rows.length) return null;
  const items = await loadOrderItems([orderId]);
  return mapOrder(rows[0] as Record<string, unknown>, items.get(orderId) || []);
}

/**
 * Reserva atômica do envio do e-mail de confirmação (idempotência):
 * só um chamador (webhook ou reconciliação) consegue reservar por vez e
 * pedidos já enviados nunca são reservados de novo.
 */
export async function claimConfirmationEmail(orderId: string): Promise<boolean> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE ollits_orders
    SET confirmation_email_status = 'sending', updated_at = NOW()
    WHERE id = ${orderId} AND status = 'paid'
      AND confirmation_email_sent_at IS NULL
      AND (confirmation_email_status IS NULL OR confirmation_email_status IN ('pending', 'failed'))
    RETURNING id
  `;
  return rows.length > 0;
}

export async function finishConfirmationEmail(orderId: string, sent: boolean) {
  await ensureSchema();
  const sql = getSql();
  await sql`
    UPDATE ollits_orders
    SET confirmation_email_status = ${sent ? 'sent' : 'failed'},
        confirmation_email_sent_at = CASE WHEN ${sent} THEN NOW() ELSE confirmation_email_sent_at END,
        updated_at = NOW()
    WHERE id = ${orderId}
  `;
}

export async function markConfirmationEmailPending(orderId: string) {
  await ensureSchema();
  const sql = getSql();
  await sql`
    UPDATE ollits_orders SET confirmation_email_status = 'pending', updated_at = NOW()
    WHERE id = ${orderId} AND confirmation_email_sent_at IS NULL
      AND (confirmation_email_status IS NULL OR confirmation_email_status = 'failed')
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

function mapOrder(row: Record<string, unknown>, items: Array<Record<string, unknown>>): OrderDetails {
  const num = (value: unknown) => (value === null || value === undefined ? null : Number(value));
  const date = (value: unknown) => (value ? new Date(String(value)).toISOString() : null);
  return {
    id: String(row.id),
    providerOrderId: row.provider_order_id ? String(row.provider_order_id) : null,
    paymentMethod: String(row.payment_method),
    status: String(row.status),
    fulfillmentStatus: String(row.fulfillment_status || 'preparing'),
    customer: row.customer_name ? {
      name: String(row.customer_name),
      email: String(row.customer_email || ''),
      whatsapp: String(row.customer_phone || ''),
      cep: String(row.address_cep || ''),
      street: String(row.address_street || ''),
      number: String(row.address_number || ''),
      complement: row.address_complement ? String(row.address_complement) : undefined,
      district: String(row.address_district || ''),
      city: String(row.address_city || ''),
      state: String(row.address_state || ''),
    } : null,
    subtotalCents: num(row.subtotal_cents),
    shippingCents: num(row.shipping_cents),
    discountCents: num(row.discount_cents),
    totalCents: num(row.total_cents),
    coupon: row.coupon ? String(row.coupon) : null,
    trackingCode: row.tracking_code ? String(row.tracking_code) : null,
    trackingCarrier: row.tracking_carrier ? String(row.tracking_carrier) : null,
    trackingUrl: row.tracking_url ? String(row.tracking_url) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    paidAt: date(row.paid_at),
    shippedAt: date(row.shipped_at),
    deliveredAt: date(row.delivered_at),
    items: items.map((item) => ({
      productId: String(item.product_id),
      productName: item.product_name ? String(item.product_name) : null,
      quantity: Number(item.quantity || 1),
      variantLabel: item.variant_label ? String(item.variant_label) : null,
      unitPriceCents: num(item.unit_price_cents),
    })),
  };
}

async function loadOrderItems(orderIds: string[]) {
  const sql = getSql();
  const grouped = new Map<string, Array<Record<string, unknown>>>();
  if (!orderIds.length) return grouped;
  const rows = await sql`
    SELECT order_id, product_id, product_name, quantity, variant_label, unit_price_cents
    FROM ollits_order_items WHERE order_id = ANY(${orderIds}) ORDER BY product_name, product_id
  `;
  for (const row of rows as Array<Record<string, unknown>>) {
    const key = String(row.order_id);
    grouped.set(key, [...(grouped.get(key) || []), row]);
  }
  return grouped;
}

/** Pedido público: exige o token não enumerável entregue ao cliente. */
export async function getOrderForCustomer(orderId: string, token: string): Promise<OrderDetails | null> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM ollits_orders
    WHERE id = ${orderId} AND review_token_hash = ${hashToken(token)} LIMIT 1
  `;
  if (!rows.length) return null;
  const items = await loadOrderItems([orderId]);
  return mapOrder(rows[0] as Record<string, unknown>, items.get(orderId) || []);
}

export async function listOrdersForAdmin(limit = 100): Promise<OrderDetails[]> {
  await ensureSchema();
  const sql = getSql();
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 200);
  const rows = await sql`SELECT * FROM ollits_orders ORDER BY created_at DESC LIMIT ${safeLimit}`;
  const ids = (rows as Array<Record<string, unknown>>).map((row) => String(row.id));
  const items = await loadOrderItems(ids);
  return (rows as Array<Record<string, unknown>>).map((row) => mapOrder(row, items.get(String(row.id)) || []));
}

export async function updateOrderFulfillment(orderId: string, input: {
  fulfillmentStatus: 'preparing' | 'shipped' | 'delivered';
  trackingCode?: string;
  trackingCarrier?: string;
  trackingUrl?: string;
}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE ollits_orders SET
      fulfillment_status = ${input.fulfillmentStatus},
      tracking_code = ${input.trackingCode?.trim() || null},
      tracking_carrier = ${input.trackingCarrier?.trim() || null},
      tracking_url = ${input.trackingUrl?.trim() || null},
      shipped_at = CASE WHEN ${input.fulfillmentStatus} IN ('shipped', 'delivered')
        THEN COALESCE(shipped_at, NOW()) ELSE shipped_at END,
      delivered_at = CASE WHEN ${input.fulfillmentStatus} = 'delivered'
        THEN COALESCE(delivered_at, NOW()) ELSE NULL END,
      updated_at = NOW()
    WHERE id = ${orderId}
    RETURNING id
  `;
  return rows.length > 0;
}
