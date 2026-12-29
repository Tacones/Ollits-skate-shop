import { NextResponse } from 'next/server';
import { getOrderForCustomer, markOrderFromMercadoPago } from '@/lib/reviews';
import { getMercadoPagoOrder } from '@/lib/mercadopago';
import { maybeSendOrderConfirmationEmail } from '@/lib/order-email';

export const runtime = 'nodejs';

/** Status do pedido para o cliente (token não enumerável) + reconciliação com o MP. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = new URL(request.url).searchParams.get('token') || '';
  if (!token) return NextResponse.json({ error: 'Link do pedido inválido.' }, { status: 400 });
  try {
    let order = await getOrderForCustomer(id, token);
    if (!order) return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    if (order.status !== 'paid' && order.providerOrderId && process.env.MERCADOPAGO_ACCESS_TOKEN) {
      try {
        const { response, result } = await getMercadoPagoOrder(order.providerOrderId);
        if (response.ok) {
          const marked = await markOrderFromMercadoPago(
            order.providerOrderId,
            result.status || 'pending',
            result.transactions?.payments?.[0]?.status,
            result.external_reference,
          );
          if (marked?.paid) await maybeSendOrderConfirmationEmail(marked.orderId);
          order = (await getOrderForCustomer(id, token)) || order;
        }
      } catch {
        // Reconciliação é complementar ao webhook; mantém o status salvo.
      }
    }
    if (order.status === 'paid') {
      // Reenvia se o e-mail ficou pendente (ex.: provedor ativado depois).
      await maybeSendOrderConfirmationEmail(order.id);
    }
    return NextResponse.json({ order });
  } catch (error) {
    console.error('Could not load customer order:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Não foi possível carregar o pedido.' }, { status: 503 });
  }
}
