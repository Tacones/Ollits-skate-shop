import { CatalogBrowser } from '@/components/catalog-browser';
import { CategoryHero, type CategoryHeroCategory } from '@/components/category-hero';

export const metadata = { title: 'Loja', description: 'Shapes, trucks, rodas, rolamentos, tênis e roupas para skate. Pague no Pix ou em até 6x no cartão, com envio para todo o Brasil.' };

const categoryStories: Partial<Record<CategoryHeroCategory, { eyebrow: string; title: string; description: string; detail: string }>> = {
  Rodas: { eyebrow: 'Ollits / contato com o chão', title: 'Rodas.', description: 'As rodas traduzem o terreno para o seu corpo. Diâmetro, dureza e formato mudam velocidade, controle e a sensação de cada sessão.', detail: 'Do asfalto liso à rua mais áspera: escolha o comportamento que combina com você.' },
  Rolamentos: { eyebrow: 'Ollits / fluidez em movimento', title: 'Rolamentos.', description: 'A rolagem começa nos detalhes. Bons rolamentos ajudam seu skate a manter velocidade e deixam cada deslocamento mais limpo.', detail: 'Manutenção, precisão e constância para o setup render mais.' },
  Acessórios: { eyebrow: 'Ollits / tudo no lugar', title: 'Peças.', description: 'Parafusos, lixas, amortecedores e ferramentas parecem pequenos, mas são o que mantém seu setup pronto para a próxima sessão.', detail: 'A base para montar, ajustar e cuidar do seu skate.' },
  'Skate Completo': { eyebrow: 'Ollits / pronto para andar', title: 'Skates.', description: 'Uma montagem equilibrada tira a dúvida do começo e coloca você na rua mais rápido, com componentes que trabalham juntos.', detail: 'Escolha um skate completo e comece a construir sua própria linha.' },
};

export default async function LojaPage({ searchParams }: { searchParams: Promise<{ categoria?: string | string[]; q?: string | string[] }> }) {
  const params = await searchParams;
  const requested = Array.isArray(params.categoria) ? params.categoria[0] : params.categoria;
  const requestedQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const story = requested && categoryStories[requested as CategoryHeroCategory];
  return <div className="container-ollits py-10 md:py-16">{story ? <CategoryHero category={requested as CategoryHeroCategory} {...story} /> : <div className="mb-12 grid gap-8 border-b border-black pb-10 md:grid-cols-[1fr_280px] md:items-end"><div><p className="eyebrow text-[var(--accent)]">Ollits Skate Shop / catálogo</p><h1 className="display mt-3 text-[clamp(3.5rem,9vw,6.5rem)] uppercase leading-[.8]">A loja</h1></div><p className="text-sm leading-relaxed text-black/60">Skates completos, peças e proteção com ajuda para pais: filtre por idade, categoria ou busque pelo nome.</p></div>}<CatalogBrowser initialCategory={requested && ['Shapes','Skate Completo','Trucks','Rodas','Rolamentos','Acessórios','Vestuário','Tênis','Longboard'].includes(requested) ? requested as 'Shapes' : 'Todos'} showCategoryFilters={!story} initialQuery={requestedQuery ?? ''}/></div>;
}
