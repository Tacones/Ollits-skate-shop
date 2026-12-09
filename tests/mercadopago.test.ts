import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import {
  buildMercadoPagoExternalCode,
  buildWebhookManifest,
  isValidWebhookSignature,
} from '../src/lib/mercadopago.ts';

const dataId = 'ORD01TEST';
const requestId = 'request-test-123';
const timestamp = '1704908010';
const secret = 'webhook-secret-test';
const manifest = buildWebhookManifest(dataId, requestId, timestamp);
const digest = createHmac('sha256', secret).update(manifest).digest('hex');

test('uses a short deterministic external_code for Mercado Pago', () => {
  const code = buildMercadoPagoExternalCode({
    id: 'ali-1005011526081279-bwart-sneaker',
    sku: 'AE-1005011526081279',
  });
  assert.match(code, /^ollits-[a-f0-9]{16}$/);
  assert.equal(code, buildMercadoPagoExternalCode({
    id: 'ali-1005011526081279-bwart-sneaker',
    sku: 'AE-1005011526081279',
  }));
});

test('external_code remains short for long or accented catalog IDs', () => {
  const code = buildMercadoPagoExternalCode({ id: 'simulador-surf-lyons-leão-amarelo'.repeat(3) });
  assert.ok(code.length <= 32);
  assert.match(code, /^[a-z0-9-]+$/);
});

 test('builds the Mercado Pago webhook manifest in the documented format', () => {
  assert.equal(manifest, 'id:ORD01TEST;request-id:request-test-123;ts:1704908010;');
});

test('accepts a valid Mercado Pago webhook signature', () => {
  assert.equal(isValidWebhookSignature({
    signatureHeader: `ts=${timestamp},v1=${digest}`,
    requestId,
    dataId,
    secret,
  }), true);
});

test('rejects a webhook with a changed signature or manifest input', () => {
  assert.equal(isValidWebhookSignature({
    signatureHeader: `ts=${timestamp},v1=${digest.slice(0, -1)}0`,
    requestId,
    dataId,
    secret,
  }), false);

  assert.equal(isValidWebhookSignature({
    signatureHeader: `ts=${timestamp},v1=${digest}`,
    requestId: 'another-request-id',
    dataId,
    secret,
  }), false);
});
