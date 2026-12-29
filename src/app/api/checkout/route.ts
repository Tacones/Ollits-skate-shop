import { NextResponse } from 'next/server';
import { products, getProductPrice } from '@/data/catalog';
import { validateProductVariants } from '@/lib/product-variants';
import {
  buildMercadoPagoExternalCode,
  createMercadoPagoOrder,
  type CreateOrderPayload,
} from '@/lib/mercadopago';
import { attachProviderOrder, createPendingOrder, type OrderItemInput } from '@/lib/reviews';
import { validateCustomerDetails } from '@/lib/customer-details';
import { cartDiscountCents, isSafeKitEligible, isValidCep, quoteShipping } from '@/lib/checkout-pricing';

export const runtime = 'nodejs';

type CheckoutRequest = {
  items?: Array<{ productId?: string; quantity?: number; variantIds?: string[] }>;
  customer?: unknown;
  coupon?: string;
  cep?: string;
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
  const customerResult = validateCustomerDetails(body.customer);
  if (!customerResult.ok) return NextResponse.json({ error: customerResult.error }, { status: 400 });
  const customer = customerResult.customer;
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    return NextResponse.json({ error: 'Pedidos temporariamente indisponíveis. Tente novamente em instantes.' }, { status: 503 });
  }

  const orderItems: CreateOrderPayload['items'] = [];
  const purchasedProductIds: string[] = [];
  const purchasedProducts: Array<{ name: string; category: string }> = [];
  const storedItems: OrderItemInput[] = [];
  let totalCents = 0;

  for (const item of body.items) {
    const product = products.find((candidate) => candidate.id === item.productId);
    const quantity = Number(item.quantity);

    if (!product || !product.available || !Number.isInteger(quantity) || quantity < 1 || quantity > 20 || (product.stock !== undefined && quantity > product.stock)) {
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
    purchasedProducts.push(product);
    storedItems.push({ productId: product.id, productName: product.name, quantity, variantLabel: variantResult.label || undefined, unitPriceCents });
    orderItems.push({
      external_code: buildMercadoPagoExternalCode(product),
      title: `${product.name}${variantResult.label ? ` — ${variantResult.label}` : ''}`.slice(0, 256),
      quantity,
      unit_price: moneyFromCents(unitPriceCents),
    });
  }

  if (!isValidCep(customer.cep)) {
    return NextResponse.json({ error: 'Informe um CEP válido para calcular o frete antes do pagamento.' }, { status: 400 });
  }
  const discount = cartDiscountCents(body.coupon, totalCents, isSafeKitEligible(purchasedProducts));
  if (body.coupon?.trim() && !discount.code) {
    return NextResponse.json({ error: 'Cupom inválido. Confira o código e tente novamente.' }, { status: 400 });
  }
  const shipping = quoteShipping(customer.cep, totalCents - discount.cents);
  if (!shipping) return NextResponse.json({ error: 'Não foi possível calcular o frete para este CEP.' }, { status: 400 });
  const finalTotalCents = totalCents - discount.cents + shipping.cents;
  if (discount.cents > 0) {
    // Distribui o desconto nos itens para a soma bater com o total cobrado.
    let remaining = discount.cents;
    for (const orderItem of orderItems) {
      if (remaining <= 0) break;
      const lineCents = Math.round(parseFloat(orderItem.unit_price) * 100) * orderItem.quantity;
      const cut = Math.min(remaining, Math.floor(lineCents * 0.9));
      const newUnitCents = Math.floor((lineCents - cut) / orderItem.quantity);
      remaining -= lineCents - newUnitCents * orderItem.quantity;
      orderItem.unit_price = moneyFromCents(newUnitCents);
    }
  }
  if (shipping.cents > 0) {
    orderItems.push({ external_code: 'ollits-frete', title: `Frete — ${shipping.label} (${shipping.estimate})`.slice(0, 256), quantity: 1, unit_price: moneyFromCents(shipping.cents) });
  }

  const origin = new URL(request.url).origin;
  let pendingOrder;
  try {
    pendingOrder = await createPendingOrder({
      productIds: purchasedProductIds, paymentMethod: 'checkout', customer, items: storedItems,
      totals: { subtotalCents: totalCents, shippingCents: shipping.cents, discountCents: discount.cents, totalCents: finalTotalCents, coupon: discount.code },
    });
  } catch (error) {
    console.error('Could not save checkout order:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Não foi possível registrar o pedido. Tente novamente em instantes.' }, { status: 503 });
  }
  const payload: CreateOrderPayload = {
    type: 'online',
    processing_mode: 'manual',
    total_amount: moneyFromCents(finalTotalCents),
    external_reference: pendingOrder.orderId,
    items: orderItems,
    config: {
      online: {
        success_url: `${origin}/pedido/${encodeURIComponent(pendingOrder.orderId)}?token=${encodeURIComponent(pendingOrder.reviewToken)}`,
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

    await attachProviderOrder(pendingOrder.orderId, result.id);

    return NextResponse.json({ checkoutUrl: result.checkout_url });
  } catch (error) {
    console.error('Mercado Pago order request failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json(
      { error: 'Não foi possível conectar ao Mercado Pago. Tente novamente em instantes.' },
      { status: 502 },
    );
  }
}
