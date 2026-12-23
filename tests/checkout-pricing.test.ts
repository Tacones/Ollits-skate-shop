import test from 'node:test';
import assert from 'node:assert/strict';
import { cartDiscountCents, couponDiscountCents, isSafeKitEligible, isValidCep, quoteShipping } from '../src/lib/checkout-pricing.ts';
import { products } from '../src/data/catalog.ts';

test('OLLITS10 applies 10% and invalid coupon is rejected', () => {
  assert.deepEqual(couponDiscountCents('ollits10', 38990), { code: 'OLLITS10', cents: 3899, percent: 10 });
  assert.equal(couponDiscountCents('NAOEXISTE', 38990).code, null);
});

test('shipping requires CEP, charges by region and is free above threshold', () => {
  assert.equal(isValidCep('01310-100'), true);
  assert.equal(isValidCep('123'), false);
  assert.equal(quoteShipping('123', 10000), null);
  assert.equal(quoteShipping('01310100', 10000)?.cents, 1990);
  assert.equal(quoteShipping('90000000', 10000)?.cents, 2490);
  assert.equal(quoteShipping('01310100', 29900)?.cents, 0);
});

test('catalog does not expose supplier store name or implausible discounts', () => {
  for (const product of products) {
    assert.equal(/Osso Skate Shop|ossobystreet/i.test(product.description || ''), false, product.id);
    assert.ok((product.discountPercent ?? 0) <= 70, product.id);
    if (product.promotionalPrice !== undefined) assert.ok(product.price <= product.promotionalPrice * 3, product.id);
  }
});

test('Kit Seguro discount is real, 10%, and does not stack with coupon', () => {
  const items = [
    { name: 'Skate Infantil Completo', category: 'Skate Completo' },
    { name: 'Capacete Infantil', category: 'Acessórios' },
    { name: 'Kit Proteção Infantil', category: 'Acessórios' },
  ];
  assert.equal(isSafeKitEligible(items), true);
  assert.equal(isSafeKitEligible(items.slice(0, 2)), false);
  assert.equal(cartDiscountCents('', 43970, true).cents, 4397);
  assert.equal(cartDiscountCents('OLLITS10', 43970, true).cents, 4397);
  assert.equal(cartDiscountCents('OLLITS10', 22990, false).cents, 2299);
});
