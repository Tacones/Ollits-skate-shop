import { NextResponse } from 'next/server';
import { products, getProductPrice } from '@/data/catalog';
import { validateProductVariants } from '@/lib/product-variants';
import { createMercadoPagoPixOrder, type CreatePixOrderPayload } from '@/lib/mercadopago';
import { attachProviderOrder, createPendingOrder } from '@/lib/reviews';
import { cartDiscountCents, isSafeKitEligible, isValidCep, quoteShipping } from '@/lib/checkout-pricing';

export const runtime = 'nodejs';

type PixRequest = {
  items?: Array<{ productId?: string; quantity?: number; variantIds?: string[] }>;
  payer?: { email?: string; firstName?: string; lastName?: string; cpf?: string };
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

  const payer = body.payer;
  const email = payer?.email?.trim() || '';
  const firstName = payer?.firstName?.trim() || '';
  const lastName = payer?.lastName?.trim() || '';
  const cpf = digits(payer?.cpf || '');
  if (!email.includes('@') || !firstName || !lastName || cpf.length !== 11) {
    return NextResponse.json({ error: 'Informe nome, sobrenome, e-mail e CPF válidos para gerar o Pix.' }, { status: 400 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0) return NextResponse.json({ error: 'Seu carrinho está vazio.' }, { status: 400 });

  let totalCents = 0;
  const purchasedProductIds: string[] = [];
  const purchasedProducts: Array<{ name: string; category: string }> = [];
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
  }

  if (!isValidCep(body.cep)) return NextResponse.json({ error: 'Informe um CEP válido para calcular o frete antes do pagamento.' }, { status: 400 });
  const discount = cartDiscountCents(body.coupon, totalCents, isSafeKitEligible(purchasedProducts));
  if (body.coupon?.trim() && !discount.code) return NextResponse.json({ error: 'Cupom inválido. Confira o código e tente novamente.' }, { status: 400 });
  const shipping = quoteShipping(body.cep || '', totalCents - discount.cents);
  if (!shipping) return NextResponse.json({ error: 'Não foi possível calcular o frete para este CEP.' }, { status: 400 });
  const finalTotalCents = totalCents - discount.cents + shipping.cents;

  const pendingOrder = process.env.DATABASE_URL || process.env.POSTGRES_URL
    ? await createPendingOrder({ productIds: purchasedProductIds, paymentMethod: 'pix' })
    : null;

  const payload: CreatePixOrderPayload = {
    type: 'online',
    processing_mode: 'automatic',
    total_amount: moneyFromCents(finalTotalCents),
    external_reference: pendingOrder?.orderId || `ollits-pix-${crypto.randomUUID()}`.slice(0, 64),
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
    if (pendingOrder) await attachProviderOrder(pendingOrder.orderId, result.id);
    return NextResponse.json({ orderId: result.id, status: result.status, statusDetail: result.status_detail, qrCode, qrCodeBase64, amount: moneyFromCents(finalTotalCents), reviewUrl: pendingOrder ? `/pedido/sucesso?orderId=${encodeURIComponent(pendingOrder.orderId)}&reviewToken=${encodeURIComponent(pendingOrder.reviewToken)}` : undefined });
  } catch (error) {
    console.error('Mercado Pago Pix request failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Não foi possível conectar ao Mercado Pago. Tente novamente em instantes.' }, { status: 502 });
  }
}
