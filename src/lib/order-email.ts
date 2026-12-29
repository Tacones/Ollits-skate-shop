import {
  claimConfirmationEmail,
  deriveOrderToken,
  finishConfirmationEmail,
  getOrderById,
  markConfirmationEmailPending,
  type OrderDetails,
} from '@/lib/reviews';
import { SITE_URL } from '@/lib/site';
import { whatsappUrl } from '@/lib/whatsapp';
import { buildConfirmationEmail } from '@/lib/order-email-template';

export { buildConfirmationEmail };

/**
 * E-mail automático de confirmação de compra (pedido pago).
 *
 * Provedor: Resend (https://resend.com), via API HTTP — sem dependência nova.
 * Para ativar em produção:
 *   1. Criar conta no Resend e verificar o domínio ollitsskateshop.com.br
 *      (registros DNS que o Resend mostra: DKIM/SPF).
 *   2. Criar uma API key e cadastrar na Vercel (Production):
 *        RESEND_API_KEY=re_...
 *        EMAIL_FROM=Ollits Skate Shop <pedidos@ollitsskateshop.com.br>
 *        SUPPORT_EMAIL=suporte@ollitsskateshop.com.br   (opcional)
 *   3. Redeployar.
 * Sem RESEND_API_KEY/EMAIL_FROM nada quebra: o pedido pago fica marcado como
 * e-mail 'pending' e o envio é tentado de novo na próxima reconciliação
 * (quando o cliente abre o link do pedido ou chega novo webhook).
 */

export function orderTrackingUrl(orderId: string): string | null {
  const token = deriveOrderToken(orderId);
  if (!token) return null;
  return `${SITE_URL}/pedido/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`;
}

/**
 * Envia a confirmação se o pedido está pago e ainda não foi enviado.
 * Idempotente e seguro para chamar do webhook e da reconciliação.
 * Nunca lança: falha de e-mail não pode quebrar pagamento/confirmação.
 */
export async function maybeSendOrderConfirmationEmail(orderId: string): Promise<'sent' | 'pending' | 'skipped'> {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!apiKey || !from) {
      await markConfirmationEmailPending(orderId);
      return 'pending';
    }
    const order = await getOrderById(orderId);
    if (!order || order.status !== 'paid' || !order.customer?.email) return 'skipped';
    const trackingUrl = orderTrackingUrl(order.id);
    if (!trackingUrl) {
      await markConfirmationEmailPending(orderId);
      return 'pending';
    }
    if (!(await claimConfirmationEmail(orderId))) return 'skipped';
    const { subject, text, html } = buildConfirmationEmail(order, trackingUrl, whatsappUrl(`Olá, Ollits! Preciso de ajuda com meu pedido ${order.id}.`));
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: [order.customer.email],
          subject,
          html,
          text,
          ...(process.env.SUPPORT_EMAIL ? { reply_to: process.env.SUPPORT_EMAIL } : {}),
        }),
      });
      if (!response.ok) throw new Error(`Resend respondeu ${response.status}`);
      await finishConfirmationEmail(orderId, true);
      return 'sent';
    } catch (error) {
      console.error('Confirmation email failed:', error instanceof Error ? error.message : 'unknown error');
      await finishConfirmationEmail(orderId, false);
      return 'pending';
    }
  } catch (error) {
    console.error('Confirmation email skipped:', error instanceof Error ? error.message : 'unknown error');
    return 'skipped';
  }
}
