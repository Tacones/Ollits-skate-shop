import { getProductPrice, products } from '../data/catalog.ts';
import { SAFE_KIT_DISCOUNT_PERCENT } from './checkout-pricing.ts';
import type { Product, ProductVariant } from '../data/catalog-schema.ts';

/**
 * Curadoria didática para pais e mães.
 * Tudo aqui é montado a partir do catálogo real: nenhum produto é inventado.
 * Se um item sair do catálogo, o kit/preset simplesmente deixa de exibi-lo.
 */

export type AgeBand = {
  slug: string;
  label: string;
  ages: string;
  height: string;
  shoe: string;
  shapeSize: string;
  truckSize: string;
  wheelSize: string;
  summary: string;
  /** Largura de shape (polegadas) considerada ideal para a faixa. */
  shapeRange: [number, number];
};

export const ageBands: AgeBand[] = [
  {
    slug: '5-a-7-anos',
    label: '5 a 7 anos',
    ages: '5 a 7 anos',
    height: 'até ~1,20 m',
    shoe: 'até nº 32',
    shapeSize: '7.0" a 7.5"',
    truckSize: '129 mm',
    wheelSize: '51–53 mm',
    summary: 'Skate menor e mais leve: a criança alcança o chão, ganha confiança e não briga com um skate de adulto.',
    shapeRange: [6.5, 7.5],
  },
  {
    slug: '8-a-11-anos',
    label: '8 a 11 anos',
    ages: '8 a 11 anos',
    height: '~1,20 m a 1,45 m',
    shoe: 'nº 33 a 37',
    shapeSize: '7.5" a 8.0"',
    truckSize: '129–139 mm',
    wheelSize: '52–54 mm',
    summary: 'A faixa mais comum do primeiro skate: tamanho equilibrado para aprender a andar, frear e começar as primeiras manobras.',
    shapeRange: [7.5, 8.0],
  },
  {
    slug: '12-anos-ou-mais',
    label: '12 anos ou mais',
    ages: '12 anos ou mais',
    height: 'acima de ~1,45 m',
    shoe: 'nº 38 ou mais',
    shapeSize: '8.0" a 8.25"',
    truckSize: '139–149 mm',
    wheelSize: '52–54 mm',
    summary: 'Já entra no tamanho de adolescente/adulto: mais estabilidade para rua, pista e evolução nas manobras.',
    shapeRange: [8.0, 8.25],
  },
];

export function ageBandBySlug(slug: string) {
  return ageBands.find((band) => band.slug === slug);
}

/** Extrai a largura do shape (ex.: 8.25) do nome do produto, quando existe. */
export function shapeWidth(product: Product): number | undefined {
  const match = product.name.match(/\b([6-9](?:[.,]\d{1,3})?)\b/);
  if (!match) return undefined;
  const value = Number(match[1].replace(',', '.'));
  return value >= 6.5 && value <= 9.5 ? value : undefined;
}

function byPrice(a: Product, b: Product) {
  return getProductPrice(a) - getProductPrice(b);
}

function available(list: Product[]) {
  return list.filter((product) => product.available && product.images[0]);
}

export const completeSkates = () => available(products.filter((p) => p.category === 'Skate Completo')).sort(byPrice);
export const helmets = () => available(products.filter((p) => /capacete/i.test(p.name))).sort(byPrice);
export const protectionKits = () => available(products.filter((p) => /kit prote/i.test(p.name))).sort(byPrice);
export const gripTapes = () => available(products.filter((p) => /^lixa/i.test(p.name) && p.category === 'Acessórios')).sort(byPrice);
export const baseScrews = () => available(products.filter((p) => /parafuso de base|parafuso base/i.test(p.name))).sort(byPrice);

/**
 * Completos indicados para a faixa etária: prioriza tamanho de shape dentro
 * da faixa e nome infantil/iniciante; completa com os completos mais
 * acessíveis quando o catálogo não traz tamanho no nome.
 */
export function completesForAgeBand(band: AgeBand, limit = 8): Product[] {
  const all = completeSkates();
  const inRange = all.filter((p) => {
    const width = shapeWidth(p);
    return width !== undefined && width >= band.shapeRange[0] && width <= band.shapeRange[1];
  });
  const beginner = all.filter((p) => /infantil|iniciante/i.test(p.name));
  const ordered = [...inRange, ...beginner, ...all];
  return [...new Map(ordered.map((p) => [p.id, p])).values()].slice(0, limit);
}

export type ParentKit = {
  slug: string;
  name: string;
  tagline: string;
  forWho: string;
  items: Product[];
  missingNote?: string;
  /** Soma dos itens avulsos. */
  subtotal: number;
  /** Desconto real aplicado na sacola/checkout (0 quando não há). */
  discount: number;
  /** Total que o cliente paga pelos itens (sem frete). */
  total: number;
};

function kitTotal(items: Product[]) {
  return items.reduce((sum, item) => sum + getProductPrice(item), 0);
}

function pricedKit(items: Product[], withSafeKitDiscount = false) {
  const subtotalCents = Math.round(kitTotal(items) * 100);
  const discountCents = withSafeKitDiscount
    ? Math.round((subtotalCents * SAFE_KIT_DISCOUNT_PERCENT) / 100)
    : 0;
  return {
    subtotal: subtotalCents / 100,
    discount: discountCents / 100,
    total: (subtotalCents - discountCents) / 100,
  };
}

/** Três kits fechados montados só com produtos reais do catálogo. */
export function parentKits(): ParentKit[] {
  const completes = completeSkates();
  const first = completes.find((p) => /infantil|iniciante/i.test(p.name)) ?? completes[0];
  // Primeiro Rolê usa outro completo: nenhum skate igual repetido entre kits.
  const firstRole = completes.find((p) => p.id !== first?.id && /infantil|iniciante/i.test(p.name) && p.images[0]?.src !== first?.images[0]?.src) ?? first;
  const helmet = helmets().find((p) => /infantil/i.test(p.name)) ?? helmets()[0];
  const protection = protectionKits().find((p) => /infantil/i.test(p.name)) ?? protectionKits()[0];
  // Evolução: completo um degrau acima da entrada, sem estourar o orçamento
  // de família (faixa de mercado R$ 359–449) + capacete não infantil.
  const evolution = completes.find((p) => getProductPrice(p) >= 359 && getProductPrice(p) <= 449 && !/infantil/i.test(p.name))
    ?? completes.find((p) => getProductPrice(p) >= 359)
    ?? completes[completes.length - 1];
  const teenHelmet = helmets().find((p) => !/infantil/i.test(p.name)) ?? helmet;

  const kits: ParentKit[] = [];
  if (firstRole) {
    kits.push({
      slug: 'primeiro-role',
      name: 'Primeiro Rolê',
      tagline: 'O skate completo para começar sem montar nada.',
      forWho: 'Para quem vai andar pela primeira vez e quer abrir a caixa e sair andando.',
      items: [firstRole],
      ...pricedKit([firstRole]),
    });
  }
  if (first && (helmet || protection)) {
    const items = [first, helmet, protection].filter((p): p is Product => Boolean(p));
    kits.push({
      slug: 'kit-seguro',
      name: 'Kit Seguro',
      tagline: 'Skate completo + capacete + proteções, com 10% de desconto no kit.',
      forWho: 'Para o primeiro skate com segurança de verdade: cabeça, joelhos e cotovelos protegidos.',
      items,
      missingNote: !helmet || !protection ? 'Um dos itens de proteção está sem estoque no momento — confira na sacola ou chame no WhatsApp.' : undefined,
      ...pricedKit(items, Boolean(helmet && protection)),
    });
  }
  if (evolution) {
    const items = [evolution, teenHelmet].filter((p): p is Product => Boolean(p));
    kits.push({
      slug: 'kit-evolucao',
      name: 'Kit Evolução',
      tagline: 'Completo de nível acima, para quem já anda e quer progredir.',
      forWho: 'Para pré-adolescentes e adolescentes que já têm base e vão para rua e pista.',
      items,
      ...pricedKit(items),
    });
  }
  return kits;
}

/** Primeira variante disponível de cada grupo (para adicionar kit à sacola). */
export function defaultVariants(product: Product): ProductVariant[] {
  const groups = [...new Set(product.variants.map((variant) => variant.name))];
  return groups
    .map((group) => product.variants.find((variant) => variant.name === group && variant.available))
    .filter((variant): variant is ProductVariant => Boolean(variant));
}

export type ProductGuidance = {
  forWho: string;
  assembled: string;
  missing: string;
};

/** Selo didático da página de produto, em linguagem de pai/mãe. */
export function productGuidance(product: Product): ProductGuidance {
  const width = shapeWidth(product);
  const band = width ? ageBands.find((b) => width >= b.shapeRange[0] && width <= b.shapeRange[1]) : undefined;
  const ageHint = band ? ` Tamanho ${width}" indicado para ${band.ages} (${band.height}).` : '';

  if (product.category === 'Skate Completo') {
    return {
      forWho: `Iniciantes e crianças/adolescentes começando no skate.${ageHint}`,
      assembled: 'Vem montado e pronto para andar — não precisa montar nem comprar peça extra para começar.',
      missing: 'Para segurança, recomendamos capacete e kit de proteções (joelheira e cotoveleira). Veja nas sugestões abaixo.',
    };
  }
  if (product.category.startsWith('Shape')) {
    return {
      forWho: `Quem já tem ou vai montar o skate peça por peça. Shape é a tábua do skate.${ageHint}`,
      assembled: 'Não vem montado: é só a tábua. Para andar, precisa de trucks, rodas, rolamentos, lixa e parafusos de base.',
      missing: 'Junte lixa e parafusos compatíveis — ou escolha um skate completo pronto.',
    };
  }
  if (product.category === 'Trucks') {
    return {
      forWho: 'Quem está montando ou trocando o truck (o eixo de metal que segura as rodas e vira o skate).',
      assembled: 'Peça avulsa, não é um skate inteiro.',
      missing: 'Confira se a largura combina com o shape: shape 7.5–8.0" usa truck 129–139 mm; 8.0–8.25" usa 139–149 mm.',
    };
  }
  if (/capacete/i.test(product.name)) {
    return {
      forWho: 'Item de segurança essencial para crianças e iniciantes.',
      assembled: 'Pronto para usar: ajuste a tira no queixo, firme sem apertar.',
      missing: 'Combine com kit de proteções (joelheira/cotoveleira) para o conjunto completo.',
    };
  }
  if (/kit prote/i.test(product.name)) {
    return {
      forWho: 'Crianças e iniciantes aprendendo a andar e cair com segurança.',
      assembled: 'Pronto para usar. Escolha o tamanho (P/M/G) conforme a idade da criança.',
      missing: 'Combine com capacete para proteção completa.',
    };
  }
  return {
    forWho: 'Quem está montando, mantendo ou evoluindo o setup.',
    assembled: 'Peça/acessório avulso — confira a descrição para saber exatamente o que vem.',
    missing: 'Na dúvida se serve para o skate do seu filho, chame no WhatsApp que a gente confirma antes da compra.',
  };
}

/** Relacionados reais para acompanhar o produto. */
export function completeTheSetup(product: Product, limit = 4): Product[] {
  const picks: Product[] = [];
  const add = (list: Product[]) => list.forEach((p) => { if (p.id !== product.id && !picks.some((x) => x.id === p.id)) picks.push(p); });

  if (product.category === 'Skate Completo') {
    add(helmets().slice(0, 1));
    add(protectionKits().slice(0, 1));
    add(gripTapes().slice(0, 1));
  } else if (product.category.startsWith('Shape')) {
    add(gripTapes().slice(0, 1));
    add(baseScrews().slice(0, 1));
    add(available(products.filter((p) => p.category === 'Trucks')).sort(byPrice).slice(0, 1));
    add(available(products.filter((p) => p.category === 'Rodas' && /roda/i.test(p.name))).sort(byPrice).slice(0, 1));
  } else if (/capacete/i.test(product.name)) {
    add(protectionKits().slice(0, 1));
    add(completeSkates().slice(0, 1));
  } else if (/kit prote/i.test(product.name)) {
    add(helmets().slice(0, 1));
    add(completeSkates().slice(0, 1));
  } else {
    add(completeSkates().slice(0, 1));
    add(helmets().slice(0, 1));
  }
  return picks.slice(0, limit);
}

export type BuilderPreset = {
  slug: string;
  name: string;
  tagline: string;
  selection: Record<string, string>;
  items: Product[];
  total: number;
};

function pickByBudget(list: Product[], target: 'cheapest' | 'mid' | 'best', maxPrice?: number) {
  const capped = maxPrice ? list.filter((p) => getProductPrice(p) <= maxPrice) : list;
  const pool = capped.length > 0 ? capped : list;
  if (pool.length === 0) return undefined;
  // Percentis, não extremos: evita peça de colecionador no preset Pro.
  const at = (fraction: number) => pool[Math.min(pool.length - 1, Math.floor(pool.length * fraction))];
  if (target === 'cheapest') return pool[0];
  if (target === 'mid') return at(0.5);
  return at(0.85);
}

function truckMm(product: Product) {
  const match = product.name.match(/\b(1\d{2})\s*mm\b/i);
  return match ? Number(match[1]) : undefined;
}

/**
 * Presets do Monte seu Skate (Iniciante/Intermediário/Pro) com peças reais,
 * lixa e parafusos inclusos. Chaves = categorias usadas no montador.
 */
export function builderPresets(): BuilderPreset[] {
  const shapes = available(products.filter((p) => p.category.startsWith('Shape') && !/decorativo/i.test(p.name) && shapeWidth(p) !== undefined)).sort(byPrice);
  const trucks = available(products.filter((p) => p.category === 'Trucks' && !/longboard|cruiser|slalon/i.test(p.name))).sort(byPrice);
  const wheels = available(products.filter((p) => p.category === 'Rodas' && /^roda/i.test(p.name) && !/longboard|patinete/i.test(p.name) && /\b5[0-6](?:[.,]\d)?\s*mm\b/i.test(p.name))).sort(byPrice);
  const bearings = available(products.filter((p) => p.category === 'Rolamentos' && /rolamentos? (abec|lyons|black sheep)/i.test(p.name))).sort(byPrice);
  const grip = gripTapes()[0];
  const screws = baseScrews()[0];

  const tiers = [
    { slug: 'iniciante', name: 'Iniciante', tagline: 'Para o primeiro skate montado peça por peça, gastando o mínimo com qualidade.', target: 'cheapest' as const },
    { slug: 'intermediario', name: 'Intermediário', tagline: 'Equilíbrio entre preço e durabilidade para quem já anda toda semana.', target: 'mid' as const },
    { slug: 'pro', name: 'Pro', tagline: 'Peças de nível alto para rua, pista e manobras — sem trocar tão cedo.', target: 'best' as const },
  ];

  // Tetos por peça: preset é orientação de orçamento, não vitrine de colecionador.
  const caps = {
    iniciante: { shape: 149.9, truck: 139.9, wheel: 59.9, bearing: 34.9 },
    intermediario: { shape: 279.9, truck: 199.9, wheel: 109.9, bearing: 52.9 },
    pro: { shape: 379.9, truck: 399.9, wheel: 219.9, bearing: 119.9 },
  } as const;

  return tiers.flatMap((tier) => {
    const cap = caps[tier.slug as keyof typeof caps];
    // Iniciante: shape até 8.0" (criança/adolescente começando não precisa de 8.25"+).
    const shapePool = tier.slug === 'iniciante'
      ? shapes.filter((p) => { const w = shapeWidth(p); return w !== undefined && w <= 8.0; })
      : shapes;
    const shape = pickByBudget(shapePool.length > 0 ? shapePool : shapes, tier.target, cap.shape);
    // Compatibilidade shape x truck: 7.5-8.0" -> 129-139mm; 8.0-8.25" -> 139-149mm.
    const width = shape ? shapeWidth(shape) : undefined;
    const compatibleTrucks = width
      ? trucks.filter((truck) => { const mm = truckMm(truck); return mm !== undefined && (width <= 8.0 ? mm >= 129 && mm <= 139 : mm >= 139 && mm <= 149); })
      : trucks;
    const truck = pickByBudget(compatibleTrucks.length > 0 ? compatibleTrucks : trucks, tier.target, cap.truck);
    const wheel = pickByBudget(wheels, tier.target, cap.wheel);
    const bearing = pickByBudget(bearings, tier.target, cap.bearing);
    const items = [shape, truck, wheel, bearing, grip, screws].filter((p): p is Product => Boolean(p));
    if (!shape || !truck || !wheel || !bearing) return [];
    return [{
      slug: tier.slug,
      name: tier.name,
      tagline: tier.tagline,
      selection: {
        Shapes: shape.id,
        Trucks: truck.id,
        Rodas: wheel.id,
        Rolamentos: bearing.id,
        ...(grip ? { Lixa: grip.id } : {}),
        ...(screws ? { Parafusos: screws.id } : {}),
      },
      items,
      ...pricedKit(items),
    }];
  });
}

export function formatBRL(value: number) {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}
