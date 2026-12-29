export type ProductImage = {
  src: string;
  alt?: string;
  position?: number;
};

export type ProductVariant = {
  id: string;
  name: string;
  value: string;
  price?: number;
  promotionalPrice?: number;
  available: boolean;
  sku?: string;
  stock?: number;
  color?: string;
};

export type Product = {
  id: string;
  sku?: string;
  name: string;
  brand?: string;
  category: string;
  subcategory?: string;
  department?: string;
  price: number;
  priceRaw?: string;
  promotionalPrice?: number;
  promotionalPriceRaw?: string;
  discountPercent?: number;
  discountPercentRaw?: string;
  variants: ProductVariant[];
  description?: string;
  specifications: Record<string, string>;
  images: ProductImage[];
  available: boolean;
  stock?: number;
  sourceUrl?: string;
  source: 'Osso Skate Shop' | 'AliExpress';
};

/** UI taxonomy retained for the existing builder/catalog navigation. */
export const categories = [
  'Shapes',
  'Trucks',
  'Rodas',
  'Rolamentos',
  'Acessórios',
  'Vestuário',
  'Tênis',
  'Skate Completo',
  'Longboard',
] as const;

export type ProductCategory = (typeof categories)[number];

/** Taxonomia do fornecedor (Osso Skate Shop), usada no menu e nos filtros. */
export const categoryGroups = [
  {
    label: 'Skate',
    subcategories: [
      'Shape Maple',
      'Marfim/Fiberglass',
      'Trucks',
      'Rodas',
      'Acessórios',
      'Amortecedores',
      'Lixas',
      'Parafusos',
      'Rolamentos',
      'Tech Deck',
      'Ferramentas',
      'Equipamentos de Proteção',
      'Grabber',
      'Skate Completo',
      'Longboard',
    ],
  },
  {
    label: 'Vestuário',
    subcategories: [
      'Bermudas',
      'Blusas',
      'Bonés',
      'Camisetas',
      'Calças',
      'Cintos',
      'Cuecas',
      'Meias',
      'Mochilas',
      'Tênis',
      'Toucas',
    ],
  },
] as const;

/** Rótulos aceitos em /loja?categoria= (inclui os legados Shapes etc.). */
export const filterCategories = [
  'Skate',
  'Shapes',
  ...categoryGroups[0].subcategories,
  'Vestuário',
  ...categoryGroups[1].subcategories.filter((item) => item !== 'Tênis'),
  'Tênis',
] as const;
