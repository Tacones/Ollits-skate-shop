import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSupplierCopyText } from '../src/lib/supplier-copy.ts';
import type { OrderDetails } from '../src/lib/reviews.ts';

const order: OrderDetails = {
  id: 'pedido-1', providerOrderId: null, paymentMethod: 'pix', status: 'paid',
  fulfillmentStatus: 'preparing',
  customer: {
    name: 'Maria Silva', email: 'maria@exemplo.com', whatsapp: '11999990000',
    cep: '01310100', street: 'Av. Paulista', number: '1000', complement: 'Apto 10',
    district: 'Bela Vista', city: 'São Paulo', state: 'SP',
  },
  subtotalCents: 7990, shippingCents: 1990, discountCents: 0, totalCents: 9980,
  coupon: null, trackingCode: null, trackingCarrier: null, trackingUrl: null,
  createdAt: '2026-12-29T12:00:00Z', paidAt: '2026-12-29T12:01:00Z',
  shippedAt: null, deliveredAt: null,
  items: [{ productId: 'capacete', productName: 'Capacete Infantil', quantity: 1, variantLabel: 'Azul · PP', unitPriceCents: 7990 }],
};

test('monta texto do fornecedor com cliente, endereço e produto', () => {
  const text = buildSupplierCopyText(order);
  assert.match(text, /Maria Silva/);
  assert.match(text, /Av\. Paulista, 1000 — Apto 10/);
  assert.match(text, /CEP 01310-100/);
  assert.match(text, /1x Capacete Infantil — Azul · PP/);
  assert.match(text, /Pedido pago/);
  assert.doesNotMatch(text, /maria@exemplo\.com/);
});

test('avisa quando o pedido ainda não está pago', () => {
  const text = buildSupplierCopyText({ ...order, status: 'pending' });
  assert.match(text, /confirmar antes de enviar/);
});
