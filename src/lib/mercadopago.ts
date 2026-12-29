import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const MERCADO_PAGO_API_URL = 'https://api.mercadopago.com';

export type MercadoPagoOrderItem = {
  external_code: string;
  title: string;
  quantity: number;
  unit_price: string;
};

/** O código do Mercado Pago é externo ao catálogo e deve ser curto, ASCII e estável. */
export function buildMercadoPagoExternalCode(product: { id: string; sku?: string }) {
  const source = product.sku || product.id;
  return `ollits-${createHash('sha256').update(source).digest('hex').slice(0, 16)}`;
}

export type CreateOrderPayload = {
  type: 'online';
  processing_mode: 'manual';
  total_amount: string;
  external_reference: string;
  items: MercadoPagoOrderItem[];
  config: {
    online: {
      success_url: string;
      failure_url: string;
      pending_url: string;
      auto_return: 'approved';
    };
  };
};

export type CreatePixOrderPayload = {
  type: 'online';
  processing_mode: 'automatic';
  total_amount: string;
  external_reference: string;
  items?: MercadoPagoOrderItem[];
  payer: {
    email: string;
    first_name: string;
    last_name: string;
    identification: { type: 'CPF'; number: string };
  };
  transactions: {
    payments: Array<{
      amount: string;
      payment_method: { id: 'pix'; type: 'bank_transfer' };
      expiration_time: string;
    }>;
  };
};

export type MercadoPagoOrder = {
  id: string;
  checkout_url?: string;
  status?: string;
  status_detail?: string;
  external_reference?: string;
  total_amount?: string;
  transactions?: {
    payments?: Array<{
      status?: string;
      status_detail?: string;
      payment_method?: {
        id?: string;
        type?: string;
        qr_code?: string;
        qr_code_base64?: string;
        ticket_url?: string;
      };
    }>;
  };
};

type SignatureParts = { timestamp: string; signature: string };

function parseSignatureHeader(value: string): SignatureParts | null {
  const parts = value.split(',').map((part) => part.trim());
  const timestamp = parts.find((part) => part.startsWith('ts='))?.slice(3);
  const signature = parts.find((part) => part.startsWith('v1='))?.slice(3);
  if (!timestamp || !signature) return null;
  return { timestamp, signature };
}

export function buildWebhookManifest(dataId: string, requestId: string, timestamp: string) {
  return `id:${dataId};request-id:${requestId};ts:${timestamp};`;
}

export function isValidWebhookSignature({ signatureHeader, requestId, dataId, secret }: {
  signatureHeader: string;
  requestId: string;
  dataId: string;
  secret: string;
}) {
  const parts = parseSignatureHeader(signatureHeader);
  if (!parts || !requestId || !dataId || !secret) return false;
  const expected = createHmac('sha256', secret)
    .update(buildWebhookManifest(dataId, requestId, parts.timestamp))
    .digest('hex');
  const received = Buffer.from(parts.signature, 'utf8');
  const calculated = Buffer.from(expected, 'utf8');
  return received.length === calculated.length && timingSafeEqual(received, calculated);
}

function requireAccessToken() {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) throw new Error('MERCADOPAGO_ACCESS_TOKEN is not configured');
  return accessToken;
}

async function mercadoPagoRequest(payload: unknown, idempotencyKey: string) {
  const response = await fetch(`${MERCADO_PAGO_API_URL}/v1/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${requireAccessToken()}`,
      'Content-Type': 'application/json',
      'X-Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  const result = await response.json() as MercadoPagoOrder & { message?: string; error?: string };
  return { response, result };
}

export function createMercadoPagoOrder(payload: CreateOrderPayload, idempotencyKey: string) {
  return mercadoPagoRequest(payload, idempotencyKey);
}

export function createMercadoPagoPixOrder(payload: CreatePixOrderPayload, idempotencyKey: string) {
  return mercadoPagoRequest(payload, idempotencyKey);
}

export async function getMercadoPagoOrder(orderId: string) {
  const response = await fetch(`${MERCADO_PAGO_API_URL}/v1/orders/${encodeURIComponent(orderId)}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${requireAccessToken()}`, 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  const result = await response.json() as MercadoPagoOrder & { message?: string; error?: string };
  return { response, result };
}
