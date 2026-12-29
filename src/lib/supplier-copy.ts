import type { OrderDetails } from './reviews';

function formatCep(cep: string) {
  const digits = cep.replace(/\D/g, '');
  return digits.length === 8 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : cep;
}

/**
 * Texto pronto para colar no WhatsApp do fornecedor.
 * Só dados de entrega e do produto — nunca CPF nem dados de pagamento.
 */
export function buildSupplierCopyText(order: OrderDetails): string {
  const customer = order.customer;
  const lines: string[] = ['*Novo pedido Ollits — dados para envio*', ''];

  if (customer) {
    lines.push(`*Cliente:* ${customer.name}`);
    lines.push(`*WhatsApp:* ${customer.whatsapp}`);
    lines.push('*Endereço de entrega:*');
    lines.push(`${customer.street}, ${customer.number}${customer.complement ? ` — ${customer.complement}` : ''}`);
    lines.push(`${customer.district} · ${customer.city}/${customer.state}`);
    lines.push(`CEP ${formatCep(customer.cep)}`);
  } else {
    lines.push('*Cliente:* sem dados de entrega registrados');
  }

  lines.push('', '*Produto(s):*');
  for (const item of order.items) {
    lines.push(`• ${item.quantity}x ${item.productName || item.productId}${item.variantLabel ? ` — ${item.variantLabel}` : ''}`);
  }

  lines.push('', order.status === 'paid'
    ? '✅ Pedido pago — pode preparar o envio.'
    : `⚠️ Status do pagamento: ${order.status} — confirmar antes de enviar.`);
  lines.push('Por favor, me envie o código de rastreio quando postar. Obrigado!');

  return lines.join('\n');
}
