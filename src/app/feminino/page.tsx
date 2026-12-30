import type { Metadata } from 'next';
import { CategoryBanner } from '@/components/category-banner';
import { ProductCard } from '@/components/product-card';
import { matchesCategoryLabel, products } from '@/data/catalog';
import type { Product } from '@/data/catalog-schema';

export const metadata: Metadata = {
  title: 'Feminino | Ollits Skate Shop',
  description: 'Tênis, roupas e acessórios femininos e unissex para skate na Ollits: camisetas, calças, bermudas, moletons, bonés e meias.',
};

// Catálogo atual não traz peças marcadas como femininas/baby look no nome:
// a vitrine reúne o vestuário e tênis unissex (sem masculino, infantil ou
// cueca), organizado por tipo, sem inventar produto que a loja não vende.
const excluded = /\b(masculin[oa]|homem|infantil|kids|crianca|menino|menina|juvenil|cueca)\b/i;
const feminineExplicit = /\b(feminin[oa]|mulher|baby look|women|woman|girl)\b/i;

const pool = products.filter(
  (product) =>
    product.available &&
    product.images[0] &&
    matchesCategoryLabel(product, 'Vestuário') &&
    !excluded.test(product.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')),
);

const used = new Set<string>();
function pick(filter: (product: Product) => boolean, limit = 8) {
  const picks: Product[] = [];
  const sorted = [...pool].sort((a, b) => {
    const fa = feminineExplicit.test(a.name) ? 0 : 1;
    const fb = feminineExplicit.test(b.name) ? 0 : 1;
    return fa - fb || a.name.localeCompare(b.name, 'pt-BR');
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
  { title: 'Camisetas e regatas', items: pick((p) => /camiseta|camisa|regata|baby look/i.test(p.name)) },
  { title: 'Calças e bermudas', items: pick((p) => /calça|bermuda|short/i.test(p.name)) },
  { title: 'Moletons e blusas', items: pick((p) => /moletom|blusa|jaqueta|corta/i.test(p.name)) },
  { title: 'Bonés, meias e mochilas', items: pick((p) => /boné|bone|meia|mochila|touca/i.test(p.name)) },
].filter((section) => section.items.length > 0);

export default function FemininoPage() {
  return (
    <main className="container-ollits py-8 md:py-12">
      <CategoryBanner label="Feminino" />
      <p className="max-w-2xl text-sm leading-relaxed text-black/60">
        Peças femininas e unissex do catálogo da Ollits, organizadas por tipo. Confira o tamanho na página do produto ou chame no WhatsApp que a gente ajuda.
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
