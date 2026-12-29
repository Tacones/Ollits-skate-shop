import { NextResponse } from 'next/server';
import { products, getProductPrice } from '@/data/catalog';
import { validateProductVariants } from '@/lib/product-variants';
import { createMercadoPagoPixOrder, type CreatePixOrderPayload } from '@/lib/mercadopago';
import { attachProviderOrder, createPendingOrder, type OrderItemInput } from '@/lib/reviews';
import { validateCustomerDetails } from '@/lib/customer-details';
import { buildMercadoPagoExternalCode } from '@/lib/mercadopago';
import { cartDiscountCents, isSafeKitEligible, isValidCep, quoteShipping } from '@/lib/checkout-pricing';

export const runtime = 'nodejs';

type PixRequest = {
  items?: Array<{ productId?: string; quantity?: number; variantIds?: string[] }>;
  payer?: { email?: string; firstName?: string; lastName?: string; cpf?: string };
  customer?: unknown;
  coupon?: string;
  cep?: string;
};

function moneyFromCents(cents: number) { return (cents / 100).toFixed(2); }
function digits(value: string) { return value.replace(/\D/g, ''); }

export async function POST(request: Request) {
  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return NextResponse.json({ error: 'Checkout ainda não foi ativado. Falta configurar a credencial segura do Mercado Pago.' }, { status: 503 });
  }

  let body: PixRequest;
  try { body = await request.json() as PixRequest; } catch { return NextResponse.json({ error: 'Dados do Pix inválidos.' }, { status: 400 }); }

  const customerResult = validateCustomerDetails(body.customer);
  if (!customerResult.ok) return NextResponse.json({ error: customerResult.error }, { status: 400 });
  const customer = customerResult.customer;
  const nameParts = customer.name.split(/\s+/).filter(Boolean);
  const email = customer.email;
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || firstName;
  const cpf = digits(body.payer?.cpf || '');
  if (cpf.length !== 11) {
    return NextResponse.json({ error: 'Informe um CPF válido para gerar o Pix.' }, { status: 400 });
  }
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    return NextResponse.json({ error: 'Pedidos temporariamente indisponíveis. Tente novamente em instantes.' }, { status: 503 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0) return NextResponse.json({ error: 'Seu carrinho está vazio.' }, { status: 400 });

  let totalCents = 0;
  const purchasedProductIds: string[] = [];
  const purchasedProducts: Array<{ name: string; category: string }> = [];
  const orderItems: OrderItemInput[] = [];
  const mercadoPagoItems: Array<{ external_code: string; title: string; quantity: number; unit_price: string }> = [];
  for (const item of body.items) {
    const product = products.find((candidate) => candidate.id === item.productId);
    const quantity = Number(item.quantity);
    if (!product || !product.available || !Number.isInteger(quantity) || quantity < 1 || quantity > 20 || (product.stock !== undefined && quantity > product.stock)) {
      return NextResponse.json({ error: 'Um dos produtos não está disponível ou tem quantidade inválida.' }, { status: 400 });
    }

    const variantResult = validateProductVariants(product, item.variantIds);
    if (!variantResult.ok) return NextResponse.json({ error: variantResult.error }, { status: 400 });

    const unitPriceCents = Math.round(getProductPrice(product) * 100);
    if (!Number.isFinite(unitPriceCents) || unitPriceCents <= 0) return NextResponse.json({ error: 'Preço inválido para um dos produtos.' }, { status: 400 });
    totalCents += unitPriceCents * quantity;
    purchasedProductIds.push(product.id);
    purchasedProducts.push(product);
    orderItems.push({ productId: product.id, productName: product.name, quantity, variantLabel: variantResult.label || undefined, unitPriceCents });
    mercadoPagoItems.push({ external_code: buildMercadoPagoExternalCode(product), title: `${product.name}${variantResult.label ? ` — ${variantResult.label}` : ''}`.slice(0, 256), quantity, unit_price: moneyFromCents(unitPriceCents) });
  }

  if (!isValidCep(customer.cep)) return NextResponse.json({ error: 'Informe um CEP válido para calcular o frete antes do pagamento.' }, { status: 400 });
  const discount = cartDiscountCents(body.coupon, totalCents, isSafeKitEligible(purchasedProducts));
  if (body.coupon?.trim() && !discount.code) return NextResponse.json({ error: 'Cupom inválido. Confira o código e tente novamente.' }, { status: 400 });
  const shipping = quoteShipping(customer.cep, totalCents - discount.cents);
  if (!shipping) return NextResponse.json({ error: 'Não foi possível calcular o frete para este CEP.' }, { status: 400 });
  const finalTotalCents = totalCents - discount.cents + shipping.cents;

  let pendingOrder;
  try {
    pendingOrder = await createPendingOrder({
      productIds: purchasedProductIds, paymentMethod: 'pix', customer, items: orderItems,
      totals: { subtotalCents: totalCents, shippingCents: shipping.cents, discountCents: discount.cents, totalCents: finalTotalCents, coupon: discount.code },
    });
  } catch (error) {
    console.error('Could not save Pix order:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Não foi possível registrar o pedido. Tente novamente em instantes.' }, { status: 503 });
  }
  if (discount.cents > 0) {
    let remaining = discount.cents;
    for (const orderItem of mercadoPagoItems) {
      if (remaining <= 0) break;
      const lineCents = Math.round(parseFloat(orderItem.unit_price) * 100) * orderItem.quantity;
      const cut = Math.min(remaining, Math.floor(lineCents * 0.9));
      const newUnitCents = Math.floor((lineCents - cut) / orderItem.quantity);
      remaining -= lineCents - newUnitCents * orderItem.quantity;
      orderItem.unit_price = moneyFromCents(newUnitCents);
    }
  }
  if (shipping.cents > 0) {
    mercadoPagoItems.push({ external_code: 'ollits-frete', title: `Frete — ${shipping.label} (${shipping.estimate})`.slice(0, 256), quantity: 1, unit_price: moneyFromCents(shipping.cents) });
  }

  const payload: CreatePixOrderPayload = {
    type: 'online',
    processing_mode: 'automatic',
    total_amount: moneyFromCents(finalTotalCents),
    external_reference: pendingOrder.orderId,
    items: mercadoPagoItems,
    payer: { email, first_name: firstName, last_name: lastName, identification: { type: 'CPF', number: cpf } },
    transactions: {
      payments: [{ amount: moneyFromCents(finalTotalCents), payment_method: { id: 'pix', type: 'bank_transfer' }, expiration_time: 'P1D' }],
    },
  };

  try {
    const { response, result } = await createMercadoPagoPixOrder(payload, crypto.randomUUID());
    const payment = result.transactions?.payments?.[0];
    const qrCode = payment?.payment_method?.qr_code;
    const qrCodeBase64 = payment?.payment_method?.qr_code_base64;
    if (!response.ok || !result.id || !qrCode) {
      console.error('Mercado Pago Pix order creation failed:', response.status, result.message || result.error);
      return NextResponse.json({ error: 'O Mercado Pago não conseguiu gerar o Pix. Tente novamente em instantes.' }, { status: 502 });
    }
    await attachProviderOrder(pendingOrder.orderId, result.id);
    return NextResponse.json({ orderId: result.id, status: result.status, statusDetail: result.status_detail, qrCode, qrCodeBase64, amount: moneyFromCents(finalTotalCents), orderUrl: `/pedido/${encodeURIComponent(pendingOrder.orderId)}?token=${encodeURIComponent(pendingOrder.reviewToken)}`, localOrderId: pendingOrder.orderId, orderToken: pendingOrder.reviewToken });
  } catch (error) {
    console.error('Mercado Pago Pix request failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Não foi possível conectar ao Mercado Pago. Tente novamente em instantes.' }, { status: 502 });
  }
}
