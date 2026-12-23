import type { Product, ProductVariant } from '@/data/catalog-schema';

/** Helpers leves para componentes client (sem importar o catálogo inteiro). */
export function formatBRL(value: number) {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

export function productPrice(product: Pick<Product, 'price' | 'promotionalPrice'>) {
  return product.promotionalPrice ?? product.price;
}

/** Primeira variante disponível de cada grupo. */
export function defaultVariants(product: Pick<Product, 'variants'>): ProductVariant[] {
  const groups = [...new Set(product.variants.map((variant) => variant.name))];
  return groups
    .map((group) => product.variants.find((variant) => variant.name === group && variant.available))
    .filter((variant): variant is ProductVariant => Boolean(variant));
}
