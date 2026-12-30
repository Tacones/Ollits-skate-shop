import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, products } from '../src/data/products.ts';
import { getProductPrice, productsByCategory, rotatingProductByCategory } from '../src/data/catalog.ts';
import { validateProductVariants } from '../src/lib/product-variants.ts';

test('catalog exposes the scalable storefront taxonomy', () => {
  assert.deepEqual(categories, ['Shapes', 'Trucks', 'Rodas', 'Rolamentos', 'Acessórios', 'Vestuário', 'Tênis', 'Skate Completo', 'Longboard']);
  assert.ok(Array.isArray(products));
  assert.ok(products.length > 0);
});

test('homepage rotation selects an available product with an image for every department', () => {
  for (const category of categories) {
    const selected = rotatingProductByCategory(category, '2026-12-13');
    assert.ok(selected, `não encontrou produto para ${category}`);
    assert.equal(selected?.available, true);
    assert.ok(selected?.images[0]?.src);
    assert.ok(productsByCategory(category).some((product) => product.id === selected?.id));
  }
});

test('supplier products keep stable ids and valid monetary fields', () => {
  const ids = new Set(products.map((product) => product.id));
  assert.equal(ids.size, products.length);
  assert.ok(products.every((product) => product.price >= 0));
  assert.ok(products.every((product) => product.promotionalPrice === undefined || product.promotionalPrice >= 0));
  assert.ok(products.every((product) => product.source === 'Osso Skate Shop' || product.source === 'AliExpress'));
  const thunder = products.find((product) => product.id === 'ali-1005010137378186-thunder-truck');
  assert.equal(thunder?.source, 'AliExpress');
  assert.equal(thunder?.brand, 'Thunder');
  assert.equal(thunder?.category, 'Trucks');
});

test('supplier promotions keep the original price above the current price', () => {
  const supplierProducts = products.filter((product) => product.source === 'Osso Skate Shop');
  assert.ok(supplierProducts.length > 800);
  assert.ok(supplierProducts.every((product) => product.promotionalPrice === undefined || product.promotionalPrice < product.price));
  const leao = supplierProducts.find((product) => product.name === 'Skate Completo Semi Profissional Leão Radical Line');
  assert.ok(leao);
  assert.equal(leao.price, 270);
  assert.equal(leao.promotionalPrice, 239.9);
  assert.equal(leao.discountPercent, 11);
});

test('effective product price prefers a promotional price and falls back to regular price', () => {
  const productWithPromo = {
    id: 'test-promo',
    name: 'Produto de teste com promoção',
    category: 'Acessórios',
    price: 100,
    promotionalPrice: 80,
    variants: [],
    specifications: {},
    images: [],
    available: true,
    source: 'Osso Skate Shop' as const,
  };
  assert.equal(getProductPrice(productWithPromo), 80);

  const productWithoutPromo = {
    ...productWithPromo,
    id: 'test-regular',
    promotionalPrice: undefined,
  };
  assert.equal(getProductPrice(productWithoutPromo), 100);
});

test('variants and images follow the scalable catalog contract', () => {
  assert.ok(products.every((product) => Array.isArray(product.variants)));
  assert.ok(products.every((product) => Array.isArray(product.images)));
  assert.ok(products.every((product) => typeof product.specifications === 'object'));
});

test('supplier image URLs are absolute when present', () => {
  assert.ok(products.every((product) => product.images.every((image) => /^(https?:\/\/|\/products\/)/.test(image.src))));
});

test('AliExpress sneaker import keeps the agreed price rule and footwear category', () => {
  const sneaker = products.find((product) => product.id === 'ali-1005011526081279-bwart-sneaker');
  assert.ok(sneaker);
  assert.equal(sneaker.category, 'Tênis');
  assert.equal(sneaker.source, 'AliExpress');
  assert.equal(sneaker.price, 214.89);
  assert.equal(sneaker.images.length, 6);
  assert.ok(sneaker.variants.some((variant) => variant.name === 'Numeração' && variant.value === '39 (EU)'));
});

test('AliExpress hoodie import keeps the agreed price rule and apparel category', () => {
  const hoodie = products.find((product) => product.id === 'ali-1005013517235191-red-bull-hoodie');
  assert.ok(hoodie);
  assert.equal(hoodie.category, 'Vestuário');
  assert.equal(hoodie.source, 'AliExpress');
  assert.equal(hoodie.brand, 'Red Bull');
  assert.equal(hoodie.price, 137.36);
  assert.equal(hoodie.images.length, 3);
  assert.ok(hoodie.variants.some((variant) => variant.name === 'Tamanho' && variant.value === 'XXXL'));
});

test('AliExpress casual shoes import keeps the agreed price rule and footwear category', () => {
  const shoes = products.find((product) => product.id === 'ali-1005013455440529-casual-shoes');
  assert.ok(shoes);
  assert.equal(shoes.category, 'Tênis');
  assert.equal(shoes.source, 'AliExpress');
  assert.equal(shoes.price, 200.86);
  assert.equal(shoes.images.length, 3);
  assert.ok(shoes.variants.some((variant) => variant.name === 'Cor' && variant.value === 'Preto'));
  assert.ok(shoes.variants.some((variant) => variant.name === 'Numeração' && variant.value === '48 (US 12,5)'));
});

test('AliExpress skate shoes import keeps the agreed price rule and footwear category', () => {
  const shoes = products.find((product) => product.id === 'ali-1005008038998136-skate-shoes');
  assert.ok(shoes);
  assert.equal(shoes.category, 'Tênis');
  assert.equal(shoes.source, 'AliExpress');
  assert.equal(shoes.price, 171.31);
  assert.equal(shoes.images.length, 6);
  assert.ok(shoes.variants.some((variant) => variant.name === 'Cor' && variant.value.includes('Baihulan')));
  assert.ok(shoes.variants.some((variant) => variant.name === 'Numeração' && variant.value === '46 (EU 45,5)'));
});

test('AliExpress Evil Smile kids set keeps the agreed price rule and apparel category', () => {
  const set = products.find((product) => product.id === 'ali-1005007406753757-evil-smile-set');
  assert.ok(set);
  assert.equal(set.category, 'Vestuário');
  assert.equal(set.source, 'AliExpress');
  assert.equal(set.brand, 'Evil Smile');
  assert.equal(set.price, 148.12);
  assert.equal(set.images.length, 6);
  assert.ok(set.variants.some((variant) => variant.name === 'Idade' && variant.value === '11–12 anos'));
});

test('AliExpress hooded set keeps the agreed price rule and apparel category', () => {
  const set = products.find((product) => product.id === 'ali-1005011878478008-hooded-set');
  assert.ok(set);
  assert.equal(set.category, 'Vestuário');
  assert.equal(set.source, 'AliExpress');
  assert.equal(set.price, 113.96);
  assert.equal(set.images.length, 6);
  assert.ok(set.variants.some((variant) => variant.name === 'Cor' && variant.value === 'Cinza'));
  assert.ok(set.variants.some((variant) => variant.name === 'Tamanho' && variant.value === 'XXXL'));
});

test('catalog images are normalized for storefront rendering', () => {
  const imageUrls = products.flatMap((product) => product.images.map((image) => image.src));
  assert.ok(imageUrls.length > 0);
  assert.ok(imageUrls.every((url) => url.startsWith('https://') || url.startsWith('/products/')));
  assert.ok(imageUrls.every((url) => !url.includes('-50-0.webp')));
  assert.ok(imageUrls.every((url) => !url.includes('empty-placeholder')));
  assert.ok(products.every((product) => !product.brand || (!product.brand.includes('s/>') && !product.brand.includes('"'))));
});

test('catalog does not repeat the same product or mix clear departments', () => {
  const fold = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g, ' ').trim();
  const productKeys = products.map((product) => `${fold(product.name)}|${fold(product.brand || '')}|${product.category}`);
  assert.equal(new Set(productKeys).size, productKeys.length);
  assert.ok(products.filter((product) => product.category === 'Trucks').every((product) => /^truck\b/i.test(product.name)));
  assert.ok(products.filter((product) => /\b(bermuda|blusa|bone|camiseta|camisa|calca|jaqueta|moletom|meia|short|jorts|jogger)\b/i.test(fold(product.name))).every((product) => product.category === 'Vestuário'));
  assert.ok(products.filter((product) => /\btenis\b/i.test(fold(product.name))).every((product) => product.category === 'Tênis'));
});

test('catalog does not reuse the same cover image inside a category', () => {
  const coversByCategory = new Map<string, Set<string>>();
  for (const product of products) {
    const cover = product.images[0]?.src;
    if (!cover) continue;
    const covers = coversByCategory.get(product.category) ?? new Set<string>();
    assert.equal(covers.has(cover), false, `${product.category} repete a capa ${cover}`);
    covers.add(cover);
    coversByCategory.set(product.category, covers);
  }
});

test('catalog text is decoded and does not expose adjacent repeated words', () => {
  const entityPattern = /&[a-z][a-z0-9]+;/i;
  const repeatedWordPattern = /\b([\p{L}\d][\p{L}\d-]*)\s+\1\b/iu;
  for (const product of products) {
    const text = [product.name, product.description || '', ...Object.values(product.specifications)].join(' ');
    assert.equal(entityPattern.test(text), false, `${product.id} expõe entidade HTML`);
    assert.equal(repeatedWordPattern.test(product.name), false, `${product.id} repete palavra no nome`);
  }
});

test('every product variation has a unique usable id and readable label', () => {
  for (const product of products) {
    const ids = product.variants.map((variant) => variant.id);
    assert.equal(new Set(ids).size, ids.length, `${product.id} repete IDs de variação`);
    assert.ok(product.variants.every((variant) => variant.id && variant.name && variant.value));
    assert.ok(product.variants.every((variant) => !/^variation\[\d+\]$/i.test(variant.name)));
  }
});

test('variant validation requires one available option in every group', () => {
  const product = products.find((item) => item.id === 'ali-1005011878478008-hooded-set');
  assert.ok(product);
  const color = product.variants.find((variant) => variant.name === 'Cor' && variant.value === 'Preto');
  const size = product.variants.find((variant) => variant.name === 'Tamanho' && variant.value === 'M');
  assert.ok(color && size);
  const valid = validateProductVariants(product, [color.id, size.id]);
  assert.equal(valid.ok, true);
  if (valid.ok) assert.match(valid.label, /Cor: Preto/);
  assert.equal(validateProductVariants(product, [color.id]).ok, false);
  assert.equal(validateProductVariants(product, ['variant-from-another-product', size.id]).ok, false);
});

test('products without variants reject forged selections', () => {
  const product = products.find((item) => item.variants.length === 0);
  assert.ok(product);
  assert.equal(validateProductVariants(product).ok, true);
  assert.equal(validateProductVariants(product, ['forged-id']).ok, false);
});

test('AliExpress lote-teste imports five complete products for skaters', () => {
  const lote = [
    ['ali-1005007815884671-chave-t-skate', 26.9],
    ['ali-1005007264578434-lixa-skate', 25.9],
    ['ali-1005009881027155-fingerboard', 15.5],
    ['ollits-kit-manutencao-skate', 59.9],
    ['ali-1005013420810979-mochila-dobravel', 102.9],
  ] as const;
  for (const [id, price] of lote) {
    const product = products.find((item) => item.id === id);
    assert.ok(product, `${id} não entrou no catálogo`);
    assert.equal(product.source, 'AliExpress');
    assert.equal(product.category, 'Acessórios');
    assert.equal(product.price, price);
    assert.ok(product.description && product.description.length > 80);
    assert.ok(product.variants.length > 0);
    assert.ok(product.images[0]?.src);
    assert.ok((product.stock ?? 0) > 0);
    assert.match(product.specifications['Observação interna'] || '', /lote-teste/i);
  }
});

import { categoryGroups } from '../src/data/catalog-schema.ts';
import { matchesCategoryLabel } from '../src/data/catalog.ts';

test('categorias do fornecedor: toda subcategoria do menu tem produto e soma fecha', () => {
  const counts = new Map<string, number>();
  for (const product of products) counts.set(product.subcategory ?? '', (counts.get(product.subcategory ?? '') ?? 0) + 1);
  for (const group of categoryGroups) {
    for (const subcategory of group.subcategories) {
      assert.ok((counts.get(subcategory) ?? 0) > 0, `${subcategory} vazia`);
    }
  }
  assert.equal([...counts.values()].reduce((a, b) => a + b, 0), products.length);
  assert.ok(products.filter((p) => matchesCategoryLabel(p, 'Shapes')).length > 0);
  assert.ok(products.filter((p) => matchesCategoryLabel(p, 'Camisetas')).every((p) => p.subcategory === 'Camisetas'));
});

test('sem produtos repetidos (mesmo nome + mesmo preço) e imagens em alta resolução', () => {
  const seen = new Set<string>();
  for (const product of products) {
    const name = product.name.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
    const key = `${name}|${(product.promotionalPrice ?? product.price).toFixed(2)}`;
    assert.ok(!seen.has(key), `produto repetido: ${product.name}`);
    seen.add(key);
    for (const image of product.images) {
      assert.ok(!/-(50|480|640)-0\.(webp|png|jpe?g)$/i.test(image.src), `imagem pequena: ${image.src}`);
    }
  }
});
