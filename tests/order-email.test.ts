import assert from 'node:assert/strict';
import test from 'node:test';
import { buildConfirmationEmail } from '../src/lib/order-email-template.ts';
import type { OrderDetails } from '../src/lib/reviews.ts';

const order: OrderDetails = {
  id: 'ollits-teste', providerOrderId: 'mp-1', paymentMethod: 'pix', status: 'paid',
  fulfillmentStatus: 'preparing',
  customer: { name: 'Cliente Teste', email: 'cliente@exemplo.com', whatsapp: '11999999999', cep: '01001-000', street: 'Rua Exemplo', number: '123', district: 'Centro', city: 'São Paulo', state: 'SP' },
  subtotalCents: 7990, shippingCents: 1990, discountCents: 0, totalCents: 9980, coupon: null,
  trackingCode: null, trackingCarrier: null, trackingUrl: null,
  createdAt: new Date().toISOString(), paidAt: new Date().toISOString(), shippedAt: null, deliveredAt: null,
  items: [{ productId: 'capacete', productName: 'Capacete Infantil', quantity: 1, variantLabel: 'Azul / PP', unitPriceCents: 7990 }],
};

test('e-mail de confirmação tem assunto, agradecimento, endereço, suporte e link', () => {
  const url = 'https://www.ollitsskateshop.com.br/pedido/ollits-teste?token=abc';
  const { subject, text, html } = buildConfirmationEmail(order, url, 'https://wa.me/5511000000000');
  assert.match(subject, /Pedido confirmado/);
  for (const body of [text, html]) {
    assert.match(body, /Pedido feito/);
    assert.match(body, /Rua Exemplo, 123/);
    assert.match(body, /Capacete Infantil/);
    assert.ok(body.includes(url));
    assert.match(body, /WhatsApp/);
  }
});
