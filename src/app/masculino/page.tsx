import type { Metadata } from 'next';
import { CategoryBanner } from '@/components/category-banner';
import { ProductCard } from '@/components/product-card';
import { matchesCategoryLabel, products } from '@/data/catalog';
import type { Product } from '@/data/catalog-schema';

export const metadata: Metadata = {
  title: 'Masculino | Ollits Skate Shop',
  description: 'Tênis, roupas e acessórios masculinos e unissex para skate na Ollits: camisetas, bermudas, calças, moletons, bonés e meias.',
};

// Página adicional ao Vestuário (que continua com todos os produtos):
// reúne o vestuário e tênis masculinos/unissex do catálogo, sem infantil
// ou feminino, organizado por tipo, sem inventar produto.
const excluded = /\b(feminin[oa]|mulher|baby look|women|woman|girl|infantil|kids|crianca|menino|menina|juvenil)\b/i;
const masculineExplicit = /\b(masculin[oa]|homem|men|man)\b/i;

const pool = products.filter(
  (product) =>
    product.available &&
    product.images[0] &&
    matchesCategoryLabel(product, 'Vestuário') &&
    !excluded.test(product.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')),
);

const used = new Set<string>();
function pick(filter: (product: Product) => boolean, limit = 10) {
  const picks: Product[] = [];
  const sorted = [...pool].sort((a, b) => {
    const ma = masculineExplicit.test(a.name) ? 0 : 1;
    const mb = masculineExplicit.test(b.name) ? 0 : 1;
    return ma - mb || a.name.localeCompare(b.name, 'pt-BR');
  });
  for (const product of sorted) {
    if (picks.length >= limit) break;
    const key = product.name.toLowerCase();
    const image = product.images[0]?.src;
    if (!filter(product) || used.has(key) || (image && used.has(image))) continue;
    used.add(key);
    if (image) used.add(image);
    picks.push(product);
  }
  return picks;
}

const sections: Array<{ title: string; items: Product[] }> = [
  { title: 'Tênis', items: pick((p) => p.category === 'Tênis') },
  { title: 'Camisetas e regatas', items: pick((p) => /camiseta|camisa|regata/i.test(p.name)) },
  { title: 'Bermudas e calças', items: pick((p) => /bermuda|calça|short/i.test(p.name)) },
  { title: 'Moletons e blusas', items: pick((p) => /moletom|blusa|jaqueta|corta/i.test(p.name)) },
  { title: 'Bonés, meias e mochilas', items: pick((p) => /boné|bone|meia|mochila|touca|cinto/i.test(p.name)) },
  { title: 'Cuecas', items: pick((p) => /cueca/i.test(p.name)) },
].filter((section) => section.items.length > 0);

export default function MasculinoPage() {
  return (
    <main className="container-ollits py-8 md:py-12">
      <CategoryBanner label="Masculino" />
      <p className="max-w-2xl text-sm leading-relaxed text-black/60">
        Peças masculinas e unissex do catálogo da Ollits, organizadas por tipo. Confira o tamanho na página do produto ou chame no WhatsApp que a gente ajuda.
      </p>
      {sections.map((section) => (
        <section key={section.title} className="mt-10" aria-label={section.title}>
          <h2 className="display text-3xl uppercase leading-[.9] sm:text-4xl">{section.title}</h2>
          <div className="catalog-grid-compact mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
            {section.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
