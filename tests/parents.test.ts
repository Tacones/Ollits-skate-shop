import assert from 'node:assert/strict';
import test from 'node:test';
import { ageBands, builderPresets, completeTheSetup, completesForAgeBand, parentKits, productGuidance } from '../src/lib/parents.ts';
import { getProductPrice, products } from '../src/data/catalog.ts';

test('kits para pais usam só produtos reais e disponíveis, com total somado', () => {
  const kits = parentKits();
  assert.ok(kits.length >= 2);
  for (const kit of kits) {
    assert.ok(kit.items.length > 0, kit.slug);
    assert.ok(kit.items.every((item) => item.available && products.some((p) => p.id === item.id)), kit.slug);
    assert.ok(kit.total > 0, kit.slug);
    const sumCents = kit.items.reduce((sum, item) => sum + Math.round(getProductPrice(item) * 100), 0);
    assert.equal(Math.round(kit.subtotal * 100), sumCents, `${kit.slug} subtotal = soma dos itens`);
    assert.equal(Math.round(kit.total * 100), sumCents - Math.round(kit.discount * 100), `${kit.slug} total = subtotal - desconto`);
  }
  const seguro = kits.find((kit) => kit.slug === 'kit-seguro');
  assert.ok(seguro, 'kit seguro existe');
  assert.ok(seguro.items.some((item) => /capacete/i.test(item.name)), 'kit seguro tem capacete');
  assert.ok(seguro.items.some((item) => /kit prote/i.test(item.name)), 'kit seguro tem proteções');
  assert.equal(seguro.discount, Math.round(seguro.subtotal * 100 * 0.1) / 100, 'desconto do kit seguro é 10% real');
});

test('entrada por idade retorna completos reais para cada faixa', () => {
  for (const band of ageBands) {
    const completes = completesForAgeBand(band);
    assert.ok(completes.length > 0, band.slug);
    assert.ok(completes.every((p) => p.category === 'Skate Completo' && p.available), band.slug);
  }
});

test('presets do montador incluem lixa e parafusos', () => {
  const presets = builderPresets();
  assert.equal(presets.length, 3);
  for (const preset of presets) {
    assert.ok(preset.selection.Shapes && preset.selection.Trucks && preset.selection.Rodas && preset.selection.Rolamentos, preset.slug);
    assert.ok(preset.selection.Lixa, `${preset.slug} tem lixa`);
    assert.ok(preset.selection.Parafusos, `${preset.slug} tem parafusos`);
    assert.ok(preset.total > 0, preset.slug);
  }
});

test('selo didático diferencia completo montado de shape avulso', () => {
  const complete = products.find((p) => p.category === 'Skate Completo' && p.available);
  const shape = products.find((p) => p.category.startsWith('Shape') && p.available);
  assert.ok(complete && shape);
  assert.match(productGuidance(complete).assembled, /montado e pronto/i);
  assert.match(productGuidance(shape).assembled, /Não vem montado/i);
  assert.ok(completeTheSetup(complete).some((p) => /capacete/i.test(p.name)));
});
