import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesParentFilter } from '../src/lib/parent-filters.ts';
import { products } from '../src/data/catalog.ts';

test('filtro por idade usa a largura real do shape/completo', () => {
  const small = { name: 'Shape Maple 7.75', category: 'Shapes', price: 199.9 };
  const mid = { name: 'Skate Completo 8.0', category: 'Skate Completo', price: 359.9 };
  const big = { name: 'Shape Maple 8.5', category: 'Shapes', price: 299.9 };
  assert.equal(matchesParentFilter(small, 'idade-8-11'), true);
  assert.equal(matchesParentFilter(small, 'idade-12-mais'), false);
  assert.equal(matchesParentFilter(mid, 'idade-12-mais'), true);
  assert.equal(matchesParentFilter(big, 'idade-12-mais'), false);
});

test('filtros de uso encontram itens reais do catálogo', () => {
  for (const filter of ['primeiro-skate', 'seguranca', 'montar-peca', 'evoluir'] as const) {
    const found = products.filter((product) => product.available && matchesParentFilter(product, filter));
    assert.ok(found.length > 0, filter);
  }
  const helmet = products.find((product) => /capacete/i.test(product.name));
  assert.ok(helmet && matchesParentFilter(helmet, 'seguranca'));
});
