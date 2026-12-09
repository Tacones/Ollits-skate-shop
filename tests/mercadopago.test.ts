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

test('uses the short product SKU for Mercado Pago external_code', () => {
  assert.equal(buildMercadoPagoExternalCode({
    id: 'ali-1005011526081279-bwart-sneaker',
    sku: 'AE-1005011526081279',
  }), 'AE-1005011526081279');
});

test('caps fallback Mercado Pago external_code at 32 characters', () => {
  assert.equal(buildMercadoPagoExternalCode({ id: 'a'.repeat(40) }).length, 32);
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
