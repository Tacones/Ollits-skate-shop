import { NextResponse } from 'next/server';
import { getMercadoPagoOrder, isValidWebhookSignature } from '@/lib/mercadopago';
import { markOrderFromMercadoPago } from '@/lib/reviews';
import { maybeSendOrderConfirmationEmail } from '@/lib/order-email';

export const runtime = 'nodejs';

type MercadoPagoWebhookBody = {
  type?: string;
  action?: string;
  data?: { id?: string };
};

export async function POST(request: Request) {
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!webhookSecret || !accessToken) {
    return NextResponse.json({ error: 'Webhook não configurado.' }, { status: 503 });
  }

  const signatureHeader = request.headers.get('x-signature');
  const requestId = request.headers.get('x-request-id');
  const url = new URL(request.url);
  const dataIdFromQuery = url.searchParams.get('data.id');

  let body: MercadoPagoWebhookBody;
  try {
    body = await request.json() as MercadoPagoWebhookBody;
  } catch {
    return NextResponse.json({ error: 'Notificação inválida.' }, { status: 400 });
  }

  const dataId = dataIdFromQuery || body.data?.id;
  if (!signatureHeader || !requestId || !dataId || !isValidWebhookSignature({
    signatureHeader,
    requestId,
    dataId,
    secret: webhookSecret,
  })) {
    return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 401 });
  }

  if (body.type && body.type !== 'order') {
    return NextResponse.json({ received: true });
  }

  try {
    const { response, result } = await getMercadoPagoOrder(dataId);
    if (!response.ok) {
      console.error('Mercado Pago order lookup failed:', response.status, result.message || result.error);
      return NextResponse.json({ error: 'Não foi possível consultar a order.' }, { status: 502 });
    }

    if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
      const paymentStatus = result.transactions?.payments?.[0]?.status;
      const marked = await markOrderFromMercadoPago(dataId, result.status || 'pending', paymentStatus, result.external_reference);
      if (marked?.paid) await maybeSendOrderConfirmationEmail(marked.orderId);
    }

    console.info('Mercado Pago order notification processed:', {
      action: body.action,
      orderId: result.id,
      status: result.status,
      statusDetail: result.status_detail,
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Mercado Pago webhook processing failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Falha ao processar a notificação.' }, { status: 502 });
  }
}
