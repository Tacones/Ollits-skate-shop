import type { Product, ProductVariant } from '@/data/catalog-schema';

export type VariantValidationResult =
  | { ok: true; selected: ProductVariant[]; label: string }
  | { ok: false; error: string };

/**
 * Confere no catálogo canônico a seleção enviada pelo navegador.
 * A quantidade de grupos é derivada do produto, nunca do payload do cliente.
 */
export function validateProductVariants(product: Product, requestedIds?: unknown): VariantValidationResult {
  const ids = requestedIds === undefined ? [] : requestedIds;
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
    return { ok: false, error: 'Seleção de variantes inválida.' };
  }

  const uniqueIds = new Set(ids);
  if (uniqueIds.size !== ids.length) {
    return { ok: false, error: 'A mesma variante foi enviada mais de uma vez.' };
  }

  const groups = Array.from(new Set(product.variants.map((variant) => variant.name)));
  if (groups.length === 0) {
    if (ids.length > 0) return { ok: false, error: 'Este produto não possui variantes selecionáveis.' };
    return { ok: true, selected: [], label: '' };
  }

  if (ids.length !== groups.length) {
    return { ok: false, error: 'Selecione uma opção em cada grupo de variantes.' };
  }

  const selected = ids.map((id) => product.variants.find((variant) => variant.id === id));
  if (selected.some((variant) => !variant)) {
    return { ok: false, error: 'Uma das variantes selecionadas não pertence a este produto.' };
  }
  const validSelected = selected as ProductVariant[];

  if (validSelected.some((variant) => !variant.available)) {
    return { ok: false, error: 'Uma das variantes selecionadas está indisponível.' };
  }

  const selectedGroups = validSelected.map((variant) => variant.name);
  if (new Set(selectedGroups).size !== groups.length || groups.some((group) => !selectedGroups.includes(group))) {
    return { ok: false, error: 'Selecione uma opção válida em cada grupo de variantes.' };
  }

  return {
    ok: true,
    selected: validSelected,
    label: validSelected.map((variant) => `${variant.name}: ${variant.value}`).join(' | '),
  };
}
