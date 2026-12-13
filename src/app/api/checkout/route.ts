import { NextResponse } from 'next/server';
import { products, getProductPrice } from '@/data/catalog';
import { validateProductVariants } from '@/lib/product-variants';
import {
  buildMercadoPagoExternalCode,
  createMercadoPagoOrder,
  type CreateOrderPayload,
} from '@/lib/mercadopago';
import { attachProviderOrder, createPendingOrder } from '@/lib/reviews';

export const runtime = 'nodejs';

type CheckoutRequest = {
  items?: Array<{ productId?: string; quantity?: number; variantIds?: string[] }>;
};

function moneyFromCents(cents: number) {
  return (cents / 100).toFixed(2);
}

export async function POST(request: Request) {
  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return NextResponse.json(
      { error: 'Checkout ainda não foi ativado. Falta configurar a credencial segura do Mercado Pago na Vercel.' },
      { status: 503 },
    );
  }

  let body: CheckoutRequest;
  try {
    body = await request.json() as CheckoutRequest;
  } catch {
    return NextResponse.json({ error: 'Dados do carrinho inválidos.' }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: 'Seu carrinho está vazio.' }, { status: 400 });
  }

  const orderItems: CreateOrderPayload['items'] = [];
  const purchasedProductIds: string[] = [];
  let totalCents = 0;

  for (const item of body.items) {
    const product = products.find((candidate) => candidate.id === item.productId);
    const quantity = Number(item.quantity);

    if (!product || !product.available || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return NextResponse.json(
        { error: 'Um dos produtos não está disponível ou tem quantidade inválida. Atualize seu carrinho.' },
        { status: 400 },
      );
    }

    const variantResult = validateProductVariants(product, item.variantIds);
    if (!variantResult.ok) return NextResponse.json({ error: variantResult.error }, { status: 400 });

    const price = getProductPrice(product);
    const unitPriceCents = Math.round(price * 100);
    if (!Number.isFinite(unitPriceCents) || unitPriceCents <= 0) {
      return NextResponse.json(
        { error: 'Preço inválido para um dos produtos. Entre em contato com a Ollits.' },
        { status: 400 },
      );
    }

    totalCents += unitPriceCents * quantity;
    purchasedProductIds.push(product.id);
    orderItems.push({
      external_code: buildMercadoPagoExternalCode(product),
      title: `${product.name}${variantResult.label ? ` — ${variantResult.label}` : ''}`.slice(0, 256),
      quantity,
      unit_price: moneyFromCents(unitPriceCents),
    });
  }

  const origin = new URL(request.url).origin;
  const pendingOrder = process.env.DATABASE_URL || process.env.POSTGRES_URL
    ? await createPendingOrder({ productIds: purchasedProductIds, paymentMethod: 'checkout' })
    : null;
  const payload: CreateOrderPayload = {
    type: 'online',
    processing_mode: 'manual',
    total_amount: moneyFromCents(totalCents),
    external_reference: pendingOrder?.orderId || `ollits-${crypto.randomUUID()}`.slice(0, 64),
    items: orderItems,
    config: {
      online: {
        success_url: pendingOrder
          ? `${origin}/pedido/sucesso?orderId=${encodeURIComponent(pendingOrder.orderId)}&reviewToken=${encodeURIComponent(pendingOrder.reviewToken)}`
          : `${origin}/pedido/sucesso`,
        failure_url: `${origin}/carrinho?pagamento=erro`,
        pending_url: `${origin}/carrinho?pagamento=pendente`,
        auto_return: 'approved',
      },
    },
  };

  try {
    const { response, result } = await createMercadoPagoOrder(payload, crypto.randomUUID());
    if (!response.ok || !result.checkout_url) {
      console.error('Mercado Pago order creation failed:', response.status, result.message || result.error);
      return NextResponse.json(
        { error: 'O Mercado Pago não conseguiu iniciar o pagamento. Tente novamente em instantes.' },
        { status: 502 },
      );
    }

    if (pendingOrder) await attachProviderOrder(pendingOrder.orderId, result.id);

    return NextResponse.json({ checkoutUrl: result.checkout_url });
  } catch (error) {
    console.error('Mercado Pago order request failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json(
      { error: 'Não foi possível conectar ao Mercado Pago. Tente novamente em instantes.' },
      { status: 502 },
    );
  }
}
