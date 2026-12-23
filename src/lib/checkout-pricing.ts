/**
 * Regras comerciais do checkout (compartilhadas entre sacola e APIs).
 * Valores em centavos para evitar erro de arredondamento.
 * Frete: tabela simples por região do CEP — ajustar aqui quando houver
 * integração com transportadora/Correios. Frete grátis acima do limite.
 */
export const FREE_SHIPPING_THRESHOLD_CENTS = 29900; // R$ 299,00 (após cupom)
export const COUPONS: Record<string, { percent: number; label: string }> = {
  OLLITS10: { percent: 10, label: '10% na primeira compra' },
};

export type ShippingQuote = { cents: number; label: string; estimate: string; free: boolean };

const SHIPPING_BY_CEP_PREFIX: Array<{ prefixes: string[]; cents: number; region: string; estimate: string }> = [
  { prefixes: ['0', '1'], cents: 1990, region: 'São Paulo e região metropolitana', estimate: '2 a 5 dias úteis' },
  { prefixes: ['2'], cents: 2490, region: 'RJ e ES', estimate: '3 a 7 dias úteis' },
  { prefixes: ['3'], cents: 2490, region: 'Minas Gerais', estimate: '3 a 7 dias úteis' },
  { prefixes: ['4'], cents: 2990, region: 'BA e SE', estimate: '5 a 10 dias úteis' },
  { prefixes: ['5'], cents: 3290, region: 'PE, AL, PB e RN', estimate: '6 a 12 dias úteis' },
  { prefixes: ['6'], cents: 3990, region: 'CE, PI, MA, PA, AP, AM, RR e AC', estimate: '8 a 15 dias úteis' },
  { prefixes: ['7'], cents: 2990, region: 'DF, GO, TO, MT, MS e RO', estimate: '5 a 10 dias úteis' },
  { prefixes: ['8'], cents: 2290, region: 'PR e SC', estimate: '3 a 7 dias úteis' },
  { prefixes: ['9'], cents: 2490, region: 'Rio Grande do Sul', estimate: '4 a 8 dias úteis' },
];

export function normalizeCep(value: string | undefined | null) {
  return (value || '').replace(/\D/g, '');
}

export function isValidCep(value: string | undefined | null) {
  return normalizeCep(value).length === 8;
}

export function quoteShipping(cep: string, subtotalAfterCouponCents: number): ShippingQuote | null {
  const digits = normalizeCep(cep);
  if (digits.length !== 8) return null;
  if (subtotalAfterCouponCents >= FREE_SHIPPING_THRESHOLD_CENTS) {
    return { cents: 0, label: 'Frete grátis', estimate: 'prazo conforme sua região', free: true };
  }
  const rule = SHIPPING_BY_CEP_PREFIX.find((item) => item.prefixes.includes(digits[0]));
  if (!rule) return null;
  return { cents: rule.cents, label: `Entrega para ${rule.region}`, estimate: rule.estimate, free: false };
}

export function couponDiscountCents(code: string | undefined | null, subtotalCents: number) {
  const coupon = COUPONS[(code || '').trim().toUpperCase()];
  if (!coupon || subtotalCents <= 0) return { code: null as string | null, cents: 0, percent: 0 };
  return {
    code: (code || '').trim().toUpperCase(),
    cents: Math.round((subtotalCents * coupon.percent) / 100),
    percent: coupon.percent,
  };
}

/**
 * Desconto real do Kit Seguro: 10% quando a sacola tem skate completo +
 * capacete + kit de proteções. Não acumula com cupom — vale o maior desconto.
 */
export const SAFE_KIT_DISCOUNT_PERCENT = 10;

export type CartDiscount = { cents: number; percent: number; label: string; code: string | null };

export function cartDiscountCents(
  couponCode: string | undefined | null,
  subtotalCents: number,
  safeKitEligible: boolean,
): CartDiscount {
  const coupon = couponDiscountCents(couponCode, subtotalCents);
  const kitCents = safeKitEligible && subtotalCents > 0
    ? Math.round((subtotalCents * SAFE_KIT_DISCOUNT_PERCENT) / 100)
    : 0;
  if (kitCents >= coupon.cents && kitCents > 0) {
    return { cents: kitCents, percent: SAFE_KIT_DISCOUNT_PERCENT, label: `Kit Seguro (-${SAFE_KIT_DISCOUNT_PERCENT}%)`, code: coupon.code };
  }
  return { cents: coupon.cents, percent: coupon.percent, label: coupon.code ? `Cupom ${coupon.code} (-${coupon.percent}%)` : '', code: coupon.code };
}

/** Elegibilidade do Kit Seguro a partir de nome/categoria dos itens. */
export function isSafeKitEligible(items: Array<{ name: string; category: string }>) {
  return items.some((item) => item.category === 'Skate Completo')
    && items.some((item) => /capacete/i.test(item.name))
    && items.some((item) => /kit prote/i.test(item.name));
}

export function formatBRL(cents: number) {
  return `R$ ${(cents / 100).toFixed(2).replace('.', ',')}`;
}
