import type { OrderDetails } from './reviews';

function formatBRL(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function buildConfirmationEmail(order: OrderDetails, trackingUrl: string, whatsapp: string) {
  const firstName = (order.customer?.name || '').trim().split(/\s+/)[0] || 'cliente';
  const supportEmail = process.env.SUPPORT_EMAIL || '';
  const address = order.customer
    ? `${order.customer.street}, ${order.customer.number}${order.customer.complement ? ` — ${order.customer.complement}` : ''} · ${order.customer.district} · ${order.customer.city}/${order.customer.state} · CEP ${order.customer.cep}`
    : '';
  const itemsText = order.items
    .map((item) => `- ${item.quantity}x ${item.productName || item.productId}${item.variantLabel ? ` (${item.variantLabel})` : ''}${item.unitPriceCents !== null ? ` — ${formatBRL(item.unitPriceCents * item.quantity)}` : ''}`)
    .join('\n');
  const itemsHtml = order.items
    .map((item) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${item.quantity}x ${escapeHtml(item.productName || item.productId)}${item.variantLabel ? ` <span style="color:#666">(${escapeHtml(item.variantLabel)})</span>` : ''}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${item.unitPriceCents !== null ? formatBRL(item.unitPriceCents * item.quantity) : ''}</td></tr>`)
    .join('');
  const total = order.totalCents !== null ? formatBRL(order.totalCents) : '';

  const subject = 'Pedido confirmado na Ollits 🛹 Acompanhe sua entrega';
  const text = [
    `Olá, ${firstName}!`,
    '',
    'Pedido feito com sucesso! Recebemos seu pagamento e já estamos preparando seu produto para envio.',
    '',
    `Pedido: ${order.id}`,
    itemsText,
    total ? `Total pago: ${total}` : '',
    address ? `Entrega: ${address}` : '',
    '',
    'Próximos passos:',
    '1. Pagamento confirmado ✓',
    '2. Preparação do pedido',
    '3. Envio — você recebe o código de rastreamento na página do pedido',
    '4. Entrega no seu endereço',
    '',
    `Acompanhe seu pedido e o rastreamento aqui: ${trackingUrl}`,
    '',
    `Precisa de ajuda? Fale com o vendedor no WhatsApp: ${whatsapp}${supportEmail ? ` ou pelo e-mail ${supportEmail}` : ''}.`,
    '',
    'Obrigado pela compra! Bom rolê 🛹',
    'Ollits Skate Shop',
  ].filter(Boolean).join('\n');

  const html = `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#111">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
  <div style="background:#fff;border:2px solid #111;padding:32px 24px">
    <p style="margin:0;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#d90429">Ollits Skate Shop</p>
    <h1 style="margin:12px 0 0;font-size:32px;line-height:1;text-transform:uppercase">Pedido feito<br/>com sucesso!</h1>
    <p style="margin:16px 0 0;font-size:15px;line-height:1.6;color:#333">Olá, ${escapeHtml(firstName)}! Recebemos seu pagamento e já estamos preparando seu produto para envio${address ? ` para <strong>${escapeHtml(address)}</strong>` : ''}. Obrigado pela compra! 🛹</p>
    <p style="margin:16px 0 0;font-size:12px;color:#666">Pedido ${escapeHtml(order.id)}</p>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:14px">${itemsHtml}
      ${total ? `<tr><td style="padding:12px 0;font-weight:bold">Total pago</td><td style="padding:12px 0;text-align:right;font-weight:bold">${total}</td></tr>` : ''}
    </table>
    <div style="margin-top:20px;background:#fafafa;border:1px solid #e5e5e5;padding:16px;font-size:14px;line-height:1.7">
      <strong>Próximos passos</strong><br/>
      1. Pagamento confirmado ✓<br/>
      2. Preparação do pedido<br/>
      3. Envio — o código de rastreamento aparece na página do pedido<br/>
      4. Entrega no seu endereço
    </div>
    <a href="${trackingUrl}" style="display:block;margin-top:24px;background:#d90429;color:#fff;text-align:center;padding:16px;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;text-decoration:none">Acompanhar meu pedido e rastreio</a>
    <p style="margin:12px 0 0;font-size:12px;color:#666;word-break:break-all">Ou copie este link: ${trackingUrl}</p>
    <p style="margin:24px 0 0;font-size:14px;line-height:1.6">Precisa de ajuda? <a href="${whatsapp}" style="color:#d90429;font-weight:bold">Fale com o vendedor no WhatsApp</a>${supportEmail ? ` ou pelo e-mail <a href="mailto:${escapeHtml(supportEmail)}" style="color:#d90429;font-weight:bold">${escapeHtml(supportEmail)}</a>` : ''}.</p>
    <p style="margin:20px 0 0;font-size:12px;color:#888">Pagamento processado com segurança pelo Mercado Pago. Seus dados são usados só para entregar seu pedido.</p>
  </div>
  <p style="text-align:center;font-size:12px;color:#888;margin:16px 0 0">Ollits Skate Shop · www.ollitsskateshop.com.br</p>
</div>
</body></html>`;

  return { subject, text, html };
}

