import supplierCatalog from './import/supplier-catalog.json' with { type: 'json' };
import externalProducts from './import/external-products.json' with { type: 'json' };
import type { Product, ProductCategory, ProductImage } from './catalog-schema.ts';
import { supplierBrands } from './brands.ts';

const invalidImageUrls = new Set([
  'https://acdn-us.mitiendanube.com/assets/themes/amazonas/static/images/empty-placeholder.png',
  'https://acdn-us.mitiendanube.com/tmp/stores/004/253/224/products/calca-orange-jeans-detalhe-costa-6381686a3c5afc72c217751394987782.png',
]);

const apparelNamePattern = /\b(bermuda|blusa|bone|camiseta|camisa|calca|jaqueta|moletom|meias?|chinelo|vestido|saia|shorts|short|gorro|touca|bucket|regata|polo|colete|macacao|cueca|jorts|jogger|corta[ -]?vento|shoulder bag)\b/i;
const footwearNamePattern = /\b(tenis)\b/i;
const truckAccessoryPattern = /\b(amortecedor|arruela|arruelas|chupeta|parafuso|parafusos|pivot cup|kit truck.*rodas|rodas.*rolamentos)\b/i;

const htmlEntities: Record<string, string> = {
  '&amp;': '&', '&nbsp;': ' ', '&ndash;': '–', '&mdash;': '—', '&quot;': '"',
  '&apos;': "'", '&ccedil;': 'ç', '&Ccedil;': 'Ç', '&atilde;': 'ã', '&Atilde;': 'Ã',
  '&aacute;': 'á', '&Aacute;': 'Á', '&eacute;': 'é', '&Eacute;': 'É', '&iacute;': 'í', '&Iacute;': 'Í', '&Egrave;': 'È',
  '&oacute;': 'ó', '&Oacute;': 'Ó', '&ocirc;': 'ô', '&uacute;': 'ú', '&Uacute;': 'Ú',
  '&uuml;': 'ü', '&ecirc;': 'ê', '&Ecirc;': 'Ê', '&agrave;': 'à', '&Agrave;': 'À',
  '&acirc;': 'â', '&Acirc;': 'Â', '&otilde;': 'õ', '&Otilde;': 'Õ', '&Ocirc;': 'Ô',
  '&bull;': '•', '&deg;': '°', '&sup2;': '²', '&ldquo;': '“', '&rdquo;': '”',
  '&ordm;': 'º', '&reg;': '®', '&copy;': '©',
};

function cleanCatalogText(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|[a-z0-9]+);/gi, (entity, decimal, hexadecimal) => {
      if (htmlEntities[entity]) return htmlEntities[entity];
      if (decimal) return String.fromCodePoint(Number(decimal));
      if (hexadecimal) return String.fromCodePoint(parseInt(hexadecimal, 16));
      return entity;
    })
    .replace(/\b([\p{L}\d][\p{L}\d-]*)\s+\1\b/giu, '$1')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const verifiedFootwearImages: Record<string, string> = {
  'Tênis 2K Azul Branco Verde Essencial': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/216734-800-auto-3d5a115bb25918f23217514791310844-480-0.webp',
  'Tênis Söusa PRT Noite Imperial': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/219252-800-auto-5a0c6bb93851267a4a17514793040202-480-0.webp',
  'Tenis Say Great Preto e Branco': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/tenis-say-great-89eb47995be16cc23f17501023772364-480-0.webp',
  'Tenis Say Skills Preto e Natural': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/tenis-say-skills-natura-f7207d0612fb283e2817501038693678-480-0.webp',
  'Tênis Tesla Vedanta Grey': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/tenis_tesla_vedanta_grey_497_1_94aea5773fa988bbf073d94d746ec5f5-fa58f95781b232317017749802152243-480-0.webp',
  'Tênis Tesla Coil Pro Black Reflect': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/dsc00790jpg_1600x1600fill_ffffff-1f38b9804c220db03617749785144512-480-0.webp',
  'Tênis Tesla Nine All White': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/001-tesla_1600x1600fill_ffffff-2b51e533ea38c6c5b017749781688843-480-0.webp',
  'Tênis Tesla Coil Bruno Silva': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/imagem-do-whatsapp-de-2025-07-02-as-100647-388a27c0-1_1600x1600fill_ffffff-0be81e7abe08ca975617631496973104-480-0.webp',
  'Tênis Tesla Hertz White Art': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/591-tesla-1_1600x1600fill_ffffff-98c71083925f849b6717537146471448-480-0.webp',
  'Tênis Tesla Fusion Send': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/shopping-4-ade5ac2734914c7f8a17749794617199-480-0.webp',
  'Tênis Tesla Fusion All Black': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/shopping-44a743a53239a3d85617749790545337-480-0.webp',
  'Tênis Tesla Coil Delux Black Tiffany': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/465-tesla_1600x1600fill_ffffff-65c3ab44ead3d2140317749783118224-480-0.webp',
  'Tênis Tesla Vedanta Black White': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/11-tesla-240704-1_1600x1600fill_ffffff-29903bd9efb157433d17749774757287-480-0.webp',
  'Tênis Tesla Nine Black Reflect': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/140-tesla-orange-1600x1600fill-ffffff_1600x1600fill_ffffff-258821a91b9fed934e17537158216268-480-0.webp',
  'Tênis Tesla Fusion Black White': 'https://acdn-us.mitiendanube.com/stores/004/253/224/products/011-tesla_1600x1600fill_ffffff-2c01a89d8a8bdf5f4a17537155933238-480-0.webp',
};

/**
 * O snapshot do fornecedor guarda variantes pequenas do CDN Nuvemshop
 * (-50-0/-480-0/-640-0), que desfocam em cards grandes e na página do
 * produto. O mesmo arquivo existe em -1024-1024 (conferido no CDN),
 * então sempre pedimos a maior resolução da mesma imagem.
 */
export function upgradeImageSrc(src: string): string {
  const https = src.replace(/^http:\/\//, 'https://');
  if (!https.includes('mitiendanube.com')) return https;
  return https.replace(/-(?:50|480|640)-0\.(webp|png|jpe?g)(?=($|[?#]))/i, '-1024-1024.$1');
}

function normalizeImage(image: ProductImage): ProductImage | null {
  if (!image.src || invalidImageUrls.has(image.src) || /empty-placeholder/i.test(image.src)) return null;
  return { ...image, src: upgradeImageSrc(image.src) };
}

const brandAliases: Array<[RegExp, string]> = [
  [/new balance/i, 'New Balance'],
  [/thrasher/i, 'Thrasher Magazine'],
  [/footprint/i, 'Footprint'],
  [/super charger/i, 'Super Charger'],
  [/osso by street/i, 'Osso By Street'],
  [/black sheep/i, 'Black Sheep'],
  [/independent/i, 'Independent'],
  [/diamond/i, 'Diamond Supply'],
  [/baker/i, 'Baker'],
  [/cisco/i, 'Cisco'],
  [/april/i, 'April Skateboards'],
  [/toy machine/i, 'Toy Machine'],
  [/shake junt/i, 'Shake Junt'],
  [/say (?:great|skills)/i, 'Say Skateboards'],
  [/tesla/i, 'Tesla'],
  [/vontz/i, 'Vontz'],
];

// Marcas vindas do fornecedor com caixa inconsistente (ex.: "black sheep" e
// "Black Sheep") devem virar uma marca só no filtro. O slug já é minúsculo,
// então URLs de marca existentes não mudam.
const canonicalBrandNames: Record<string, string> = {
  'black sheep': 'Black Sheep',
  'osso by street': 'Osso By Street',
  classic: 'Classic',
  'milk skateboard': 'Milk Skateboards',
  'milk skateboards': 'Milk Skateboards',
  lyons: 'Lyons Skateboards',
  'lyons skateboards': 'Lyons Skateboards',
};

function canonicalBrand(brand: string) {
  const key = brand.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (canonicalBrandNames[key]) return canonicalBrandNames[key];
  const known = supplierBrands.find(
    (candidate) => candidate.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() === key,
  );
  return known ?? brand.trim();
}

function inferBrandFromName(name: string) {
  const alias = brandAliases.find(([pattern]) => pattern.test(name));
  if (alias) return alias[1];

  const normalizedName = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return [...supplierBrands]
    .sort((a, b) => b.length - a.length)
    .find((brand) => {
      const normalizedBrand = brand.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      return normalizedName.includes(normalizedBrand);
    });
}

function sanitizeStoreText(value: string) {
  return value
    .replace(/Aqui na Osso Skate Shop/gi, 'Aqui na Ollits Skate Shop')
    .replace(/na Osso Skate Shop/gi, 'na Ollits Skate Shop')
    .replace(/Osso Skate Shop/gi, 'Ollits Skate Shop')
    .replace(/ossobystreet(\.com\.br)?/gi, 'ollitsskateshop.com.br')
    .replace(/Navegue (pela|na) nossa Skate Shop Online/gi, 'Navegue pela nossa loja online');
}

const apparelSubcategoryPatterns: Array<[RegExp, string]> = [
  [/\bbone\b|\bbucket\b/i, 'Bonés'],
  [/\bcamiseta\b|\bcamisa\b|\bregata\b|\bpolo\b/i, 'Camisetas'],
  [/\bcalca\b/i, 'Calças'],
  [/\bbermuda\b|\bshorts?\b|\bjorts\b/i, 'Bermudas'],
  [/\bmeias?\b/i, 'Meias'],
  [/\bmochila\b|shoulder bag/i, 'Mochilas'],
  [/\btouca\b|\bgorro\b/i, 'Toucas'],
  [/\bblusa\b|\bmoletom\b|\bjaqueta\b|\bcolete\b|corta[ -]?vento/i, 'Blusas'],
  [/\bcinto\b/i, 'Cintos'],
  [/\bcueca\b/i, 'Cuecas'],
];

const accessorySubcategoryPatterns: Array<[RegExp, string]> = [
  [/\bgrabbers?\b/i, 'Grabber'],
  [/\bamortecedor/i, 'Amortecedores'],
  [/\blixa\b/i, 'Lixas'],
  [/\bparafuso/i, 'Parafusos'],
  [/\brolamento/i, 'Rolamentos'],
  [/tech ?deck|fingerboard/i, 'Tech Deck'],
  [/\bferramenta\b|\bchave\b(?!iro)/i, 'Ferramentas'],
  [/\bcapacete\b|\bjoelheira\b|\bcotoveleira\b|\bmunhequeira\b|\bprotecao\b/i, 'Equipamentos de Proteção'],
];

/** Subcategoria idêntica à do fornecedor, a partir da categoria + nome. */
export function inferSubcategory(name: string, category: string): string {
  const normalized = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (category === 'Shape Maple') return 'Shape Maple';
  if (category === 'Shape Marfim / Fiber') return 'Marfim/Fiberglass';
  if (category === 'Tênis') return 'Tênis';
  if (category === 'Vestuário') {
    return apparelSubcategoryPatterns.find(([pattern]) => pattern.test(normalized))?.[1] ?? 'Vestuário';
  }
  if (category === 'Acessórios') {
    // Cintos/mochilas vêm como Acessórios no fornecedor, mas são Vestuário.
    const apparel = apparelSubcategoryPatterns.find(([pattern]) => pattern.test(normalized))?.[1];
    if (apparel) return apparel;
    return accessorySubcategoryPatterns.find(([pattern]) => pattern.test(normalized))?.[1] ?? 'Acessórios';
  }
  return category;
}

function normalizeProduct(product: Product): Product {
  const cleanedSpecifications = Object.fromEntries(
    Object.entries(product.specifications).map(([key, value]) => [cleanCatalogText(key), sanitizeStoreText(cleanCatalogText(value))]),
  );
  const images = product.images
    .map(normalizeImage)
    .filter((image): image is ProductImage => Boolean(image))
    .filter((image, index, all) => all.findIndex((item) => item.src === image.src) === index);

  const rawBrandIsUsable = Boolean(product.brand && !product.brand.includes('"') && !product.brand.includes('s/>'));
  const brand = inferBrandFromName(product.name) || (rawBrandIsUsable ? product.brand : undefined);

  const verifiedImage = verifiedFootwearImages[product.name];
  const apparelImages = apparelNamePattern.test(product.name) && images.length > 0
    ? images.every((image) => image.src.startsWith('/products/')) ? images : [images[images.length - 1]]
    : images;
  const normalizedImages = verifiedImage
    ? [{ src: upgradeImageSrc(verifiedImage), alt: product.name, position: 0 }]
    : apparelImages;

  const category = inferCategory({ ...product, images: normalizedImages });
  const subcategory = inferSubcategory(product.name, category);

  const usedVariantIds = new Set<string>();
  const variants = product.variants.map((variant, index) => {
    const rawVariantId = cleanCatalogText(variant.id).toLocaleLowerCase('pt-BR').replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || `variant-${index + 1}`;
    let variantId = rawVariantId;
    let suffix = 2;
    while (usedVariantIds.has(variantId)) variantId = `${rawVariantId}-${suffix++}`;
    usedVariantIds.add(variantId);
    const cleanedName = cleanCatalogText(variant.name);
    const optionMatch = cleanedName.match(/^variation\[(\d+)\]$/i);
    return {
      ...variant,
      id: variantId,
      name: optionMatch ? `Opção ${Number(optionMatch[1]) + 1}` : cleanedName,
      value: cleanCatalogText(variant.value),
    };
  });

  // Preço "de" implausível (ex.: R$ 750 -> R$ 34,90) destrói confiança e pode
  // gerar reclamação: mantém o preço atual e remove o desconto exibido.
  const currentPrice = product.promotionalPrice ?? product.price;
  const implausibleDiscount = product.promotionalPrice !== undefined
    && currentPrice > 0
    && (product.price > currentPrice * 3 || (product.discountPercent ?? 0) > 70);
  const pricing = implausibleDiscount
    ? { price: currentPrice, promotionalPrice: undefined, priceRaw: `R$ ${currentPrice.toFixed(2).replace('.', ',')}`, discountPercent: undefined, discountPercentRaw: undefined }
    : {};

  return {
    ...product,
    ...pricing,
    name: cleanCatalogText(product.name),
    brand: brand ? canonicalBrand(cleanCatalogText(brand)) : undefined,
    description: product.description ? sanitizeStoreText(cleanCatalogText(product.description)) : undefined,
    specifications: cleanedSpecifications,
    variants,
    images: normalizedImages.map((image) => ({ ...image, alt: image.alt ? cleanCatalogText(image.alt) : image.alt })),
    category,
    subcategory,
  };
}

function isCatalogPlaceholder(product: Product) {
  const name = product.name.trim().toLocaleLowerCase('pt-BR');
  return name === 'produtos' || name === 'descri&ccedil;&atilde;o' || name === 'descrição';
}

function inferCategory(product: Product) {
  const name = product.name.trim();
  const description = product.description || '';
  const normalizedName = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const normalizedDescription = description.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (footwearNamePattern.test(normalizedName)) return 'Tênis';
  if (apparelNamePattern.test(normalizedName) || (name.length < 16 && apparelNamePattern.test(normalizedDescription))) return 'Vestuário';
  // Longboard é só o board (completo ou shape). Acessório "para longboard"
  // (amortecedor, lixa, parafuso, pads, chupeta) vai para Acessórios, roda
  // de longboard para Rodas e truck de longboard para Trucks — nada misturado.
  if (/\blongboard\b/i.test(normalizedName)) {
    if (/^(skate\s+)?longboard\b/i.test(normalizedName) || /^shape\s+longboard\b/i.test(normalizedName)) return 'Longboard';
    if (/\broda/i.test(normalizedName)) return 'Rodas';
    if (/^truck\b/i.test(normalizedName)) return 'Trucks';
    return 'Acessórios';
  }
  if (/\b(simulador de surf)\b/i.test(normalizedName) && !/^shape\b/i.test(normalizedName)) return 'Skate Completo';
  if (/^porcas?\b/i.test(normalizedName)) return 'Acessórios';
  if (/^kit truck\b/i.test(normalizedName)) return 'Acessórios';
  if (product.category === 'Trucks' && truckAccessoryPattern.test(name)) return 'Acessórios';
  if (product.category === 'Acessórios' && /^(truck|trucks)\b/i.test(name) && !truckAccessoryPattern.test(name)) return 'Trucks';
  if (product.category === 'Acessórios' && /\b(skate montado|skate completo|completo infantil)\b/i.test(name)) return 'Skate Completo';
  if (product.category === 'Acessórios' && /\bshape\b/i.test(name)) return /\b(marfim|fiber|fiberglass)\b/i.test(name) ? 'Shape Marfim / Fiber' : 'Shape Maple';
  if (product.category === 'Acessórios' && /\b(rolamento|rolamentos|bearing|bearings)\b/i.test(name)) return 'Rolamentos';
  if (product.category === 'Acessórios' && /\b(roda|rodas|wheel|wheels)\b/i.test(name)) return 'Rodas';
  return product.category;
}

function deduplicateProducts(catalog: Product[]) {
  // O fornecedor tem cadastros duplicados do mesmo produto (ids diferentes,
  // marca/categoria divergentes no snapshot). Mesmo nome normalizado + mesmo
  // preço de venda = mesmo produto; variantes legítimas têm nome ou preço
  // diferentes (cor/tamanho no nome) e são preservadas. Fica o melhor
  // cadastro: disponível primeiro, depois o com mais fotos.
  const bestByKey = new Map<string, Product>();
  const order: string[] = [];
  for (const product of catalog) {
    const name = product.name.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
    const price = product.promotionalPrice ?? product.price;
    const key = `${name}|${price.toFixed(2)}`;
    const current = bestByKey.get(key);
    if (!current) {
      bestByKey.set(key, product);
      order.push(key);
      continue;
    }
    const score = (item: Product) => (item.available ? 100 : 0) + item.images.length;
    if (score(product) > score(current)) bestByKey.set(key, product);
  }
  return order.map((key) => bestByKey.get(key) as Product);
}

function prioritizeDistinctCoverImages(catalog: Product[]) {
  const usedCoverImagesByCategory = new Map<string, Set<string>>();
  const productsWithDistinctCovers = catalog.map((product) => {
    const usedCoverImages = usedCoverImagesByCategory.get(product.category) ?? new Set<string>();
    usedCoverImagesByCategory.set(product.category, usedCoverImages);

    // Importações antigas colocaram uma capa genérica na posição 0. Procuramos
    // de trás para frente a primeira foto ainda não usada na mesma categoria,
    // mantendo todas as fotos restantes para a galeria do produto.
    const coverIndex = [...product.images.keys()]
      .reverse()
      .find((index) => !usedCoverImages.has(product.images[index].src));
    const selectedCoverIndex = coverIndex ?? Math.max(product.images.length - 1, 0);
    const cover = product.images[selectedCoverIndex];
    if (cover) usedCoverImages.add(cover.src);

    return cover
      ? { ...product, images: [cover, ...product.images.filter((_, index) => index !== selectedCoverIndex)] }
      : product;
  });

  // Se a origem não trouxe nenhuma outra foto, não exibimos dois cards com a
  // mesma imagem dentro da categoria. O primeiro cadastro é preservado.
  const seenCoverImages = new Set<string>();
  return productsWithDistinctCovers.filter((product) => {
    const cover = product.images[0]?.src;
    if (!cover) return true;
    const key = `${product.category}|${cover}`;
    if (seenCoverImages.has(key)) return false;
    seenCoverImages.add(key);
    return true;
  });
}

/** Canonical dataset. The checked-in snapshot is supplier-sourced; future refreshes use the live importer. */
const supplierProducts = (supplierCatalog.products as Product[])
  .filter((product) => !isCatalogPlaceholder(product))
  .map(normalizeProduct);

const externalCatalogProducts = (externalProducts as unknown as Product[]).map(normalizeProduct);

export const products = prioritizeDistinctCoverImages(
  deduplicateProducts([...supplierProducts, ...externalCatalogProducts]),
);

export const featuredProducts = products.filter((product) => product.available);

export function productsByCategory(category: ProductCategory) {
  if (category === 'Shapes') {
    return products.filter((product) => product.category.startsWith('Shape '));
  }
  return products.filter((product) => product.category === category);
}

export function rotatingProductByCategory(category: ProductCategory, seed = new Date().toISOString().slice(0, 10)) {
  const available = productsByCategory(category).filter((product) => product.available && product.images[0]);
  if (available.length === 0) return undefined;

  const key = `${seed}:${category}`;
  const hash = [...key].reduce((value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0, 7);
  return available[hash % available.length];
}

export function productsByBrand(brand: string) {
  return products.filter((product) => product.brand === brand);
}

export function getProductPrice(product: Product) {
  return product.promotionalPrice ?? product.price;
}


const skateCategories = new Set(['Shape Maple', 'Shape Marfim / Fiber', 'Trucks', 'Rodas', 'Rolamentos', 'Acessórios', 'Skate Completo', 'Longboard']);

/** Casa um rótulo de filtro/menu (novo ou legado) com um produto. */
export function matchesCategoryLabel(product: Product, label: string): boolean {
  if (label === 'Todos') return true;
  if (label === 'Shapes') return product.category.startsWith('Shape');
  if (label === 'Skate') return skateCategories.has(product.category);
  if (label === 'Vestuário') return product.category === 'Vestuário' || product.category === 'Tênis' || product.subcategory === 'Cintos' || product.subcategory === 'Mochilas';
  if (label === 'Acessórios') return product.category === 'Acessórios';
  return product.subcategory === label || product.category === label;
}
