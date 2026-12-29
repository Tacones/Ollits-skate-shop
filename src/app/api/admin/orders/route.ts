import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { listOrdersForAdmin, updateOrderFulfillment } from '@/lib/reviews';

export const runtime = 'nodejs';

async function isAdmin() {
  const session = await getServerSession(authOptions);
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  return Boolean(session?.user?.email && adminEmail && session.user.email.toLowerCase() === adminEmail);
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 });
  try {
    return NextResponse.json({ orders: await listOrdersForAdmin() });
  } catch (error) {
    console.error('Could not list admin orders:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Não foi possível carregar os pedidos.' }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 });
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; }
  catch { return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 }); }
  const orderId = typeof body.orderId === 'string' ? body.orderId : '';
  const fulfillmentStatus = body.fulfillmentStatus;
  if (!orderId || !['preparing', 'shipped', 'delivered'].includes(String(fulfillmentStatus))) {
    return NextResponse.json({ error: 'Informe o pedido e um status de envio válido.' }, { status: 400 });
  }
  const trackingUrl = typeof body.trackingUrl === 'string' ? body.trackingUrl.trim() : '';
  if (trackingUrl && !/^https?:\/\//i.test(trackingUrl)) {
    return NextResponse.json({ error: 'O link de rastreamento deve começar com http:// ou https://.' }, { status: 400 });
  }
  try {
    const updated = await updateOrderFulfillment(orderId, {
      fulfillmentStatus: fulfillmentStatus as 'preparing' | 'shipped' | 'delivered',
      trackingCode: typeof body.trackingCode === 'string' ? body.trackingCode.slice(0, 80) : undefined,
      trackingCarrier: typeof body.trackingCarrier === 'string' ? body.trackingCarrier.slice(0, 80) : undefined,
      trackingUrl: trackingUrl.slice(0, 500) || undefined,
    });
    if (!updated) return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Could not update order fulfillment:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Não foi possível atualizar o pedido.' }, { status: 503 });
  }
}
