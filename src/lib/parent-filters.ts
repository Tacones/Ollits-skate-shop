import type { Product } from '@/data/catalog-schema';

/**
 * Filtros didáticos derivados só de dados reais do catálogo:
 * largura no nome do shape/completo, palavras do nome e categoria.
 * Nada de atributo inventado — quando não dá para saber, o produto
 * simplesmente não entra no filtro específico.
 */
export type ParentFilter =
  | 'todos'
  | 'idade-5-7'
  | 'idade-8-11'
  | 'idade-12-mais'
  | 'primeiro-skate'
  | 'seguranca'
  | 'montar-peca'
  | 'evoluir';

export const parentFilterOptions: Array<{ value: ParentFilter; label: string; hint: string }> = [
  { value: 'todos', label: 'Tudo', hint: 'Catálogo completo' },
  { value: 'idade-5-7', label: '5 a 7 anos', hint: 'Shape até 7.5"' },
  { value: 'idade-8-11', label: '8 a 11 anos', hint: 'Shape 7.5" a 8.0"' },
  { value: 'idade-12-mais', label: '12 anos ou mais', hint: 'Shape 8.0" a 8.25"' },
  { value: 'primeiro-skate', label: 'Primeiro skate', hint: 'Completo/infantil' },
  { value: 'seguranca', label: 'Segurança', hint: 'Capacete e proteções' },
  { value: 'montar-peca', label: 'Montar peça a peça', hint: 'Shape, truck, roda…' },
  { value: 'evoluir', label: 'Para evoluir', hint: 'Um degrau acima' },
];

export function shapeWidthFromName(name: string): number | undefined {
  const match = name.match(/\b([6-9](?:[.,]\d{1,3})?)\b/);
  if (!match) return undefined;
  const value = Number(match[1].replace(',', '.'));
  return value >= 6.5 && value <= 9.5 ? value : undefined;
}

const AGE_RANGES: Partial<Record<ParentFilter, [number, number]>> = {
  'idade-5-7': [6.5, 7.5],
  'idade-8-11': [7.5, 8.0],
  'idade-12-mais': [8.0, 8.25],
};

export function matchesParentFilter(
  product: Pick<Product, 'name' | 'category' | 'price' | 'promotionalPrice'>,
  filter: ParentFilter,
): boolean {
  if (filter === 'todos') return true;
  const name = product.name.toLocaleLowerCase('pt-BR');
  const price = product.promotionalPrice ?? product.price;

  const range = AGE_RANGES[filter];
  if (range) {
    const width = shapeWidthFromName(product.name);
    const sized = product.category === 'Skate Completo' || product.category.startsWith('Shape');
    if (sized && width !== undefined) return width >= range[0] && width <= range[1];
    // Sem tamanho no nome, só entra pelo nome explícito infantil na faixa menor.
    return filter === 'idade-5-7' && /infantil/.test(name);
  }
  if (filter === 'primeiro-skate') {
    return product.category === 'Skate Completo' || /infantil|iniciante/.test(name);
  }
  if (filter === 'seguranca') {
    return /capacete|kit prote|joelheira|cotoveleira|munhequeira/.test(name);
  }
  if (filter === 'montar-peca') {
    return ['Trucks', 'Rodas', 'Rolamentos', 'Acessórios'].includes(product.category)
      || product.category.startsWith('Shape');
  }
  if (filter === 'evoluir') {
    const width = shapeWidthFromName(product.name);
    return (product.category === 'Skate Completo' && price >= 359 && !/infantil/.test(name))
      || (product.category.startsWith('Shape') && width !== undefined && width >= 8.0)
      || /\bpro\b|maple/.test(name);
  }
  return true;
}
