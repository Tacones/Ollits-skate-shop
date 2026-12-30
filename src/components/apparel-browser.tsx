'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ProductCard } from '@/components/product-card';
import { matchesCategoryLabel, products } from '@/data/catalog';

type Audience = 'Todos' | 'Masculino' | 'Feminino' | 'Infantil' | 'Unissex';
type Garment = 'Todas as peças' | 'Camisetas e camisas' | 'Calças' | 'Bermudas e shorts' | 'Moletons e jaquetas' | 'Bonés e gorros' | 'Meias' | 'Conjuntos' | 'Outras peças';

const audienceInfo: Record<Audience, { eyebrow: string; title: string; description: string; detail: string; image: string }> = {
  Todos: { eyebrow: 'Ollits / vestir a cultura', title: 'Vestuário.', description: 'Peças para a sessão, para a rua e para os dias em que o skate vira linguagem. Escolha seu caminho e encontre seu estilo.', detail: 'Skate / esporte / arte / estilo', image: '/vestuario/unissex.jpg' },
  Masculino: { eyebrow: 'Ollits / masculino', title: 'Na rua.', description: 'Modelagens amplas, conforto para se mover e atitude para chegar na sessão do seu jeito.', detail: 'Do aquecimento ao rolê', image: '/vestuario/masculino.jpg' },
  Feminino: { eyebrow: 'Ollits / feminino', title: 'Com atitude.', description: 'Estilo, liberdade e movimento em peças escolhidas para acompanhar cada linha, manobra e conquista.', detail: 'Presença que se movimenta', image: '/vestuario/feminino.jpg' },
  Infantil: { eyebrow: 'Ollits / infantil', title: 'Primeiro rolê.', description: 'Conforto para brincar, aprender e descobrir o skate com segurança, leveza e muita personalidade.', detail: 'Para quem está começando', image: '/vestuario/infantil.jpg' },
  Unissex: { eyebrow: 'Ollits / unissex', title: 'Sem rótulo.', description: 'Peças que atravessam estilos e deixam você livre para montar seu visual com a sua própria leitura da rua.', detail: 'Seu estilo, suas regras', image: '/vestuario/unissex.jpg' },
};

const audiences: Audience[] = ['Todos', 'Masculino', 'Feminino', 'Infantil', 'Unissex'];
const garments: Garment[] = ['Todas as peças', 'Camisetas e camisas', 'Calças', 'Bermudas e shorts', 'Moletons e jaquetas', 'Bonés e gorros', 'Meias', 'Conjuntos', 'Outras peças'];

function normalized(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

function audienceOf(productName: string): Audience {
  const name = normalized(productName);
  if (/\b(infantil|kids|crianca|menino|menina|bebe|baby|juvenil)\b/.test(name) || /\b\d{1,2}[–-]\d{1,2}\s*anos\b/.test(name)) return 'Infantil';
  if (/\b(feminina|feminino|mulher|women|woman|girl)\b/.test(name)) return 'Feminino';
  if (/\b(masculina|masculino|homem|men)\b/.test(name)) return 'Masculino';
  return 'Unissex';
}

function garmentOf(productName: string): Garment {
  const name = normalized(productName);
  if (/\b(camiseta|camisa|blusa|regata|polo)\b/.test(name)) return 'Camisetas e camisas';
  if (/\b(calca|jogger)\b/.test(name)) return 'Calças';
  if (/\b(bermuda|short|jorts)\b/.test(name)) return 'Bermudas e shorts';
  if (/\b(moletom|jaqueta|colete)\b|corta[ -]?vento/.test(name)) return 'Moletons e jaquetas';
  if (/\b(bone|gorro|touca|bucket)\b/.test(name)) return 'Bonés e gorros';
  if (/\b(meias?)\b/.test(name)) return 'Meias';
  if (/\b(conjunto)\b/.test(name)) return 'Conjuntos';
  return 'Outras peças';
}

export function ApparelBrowser() {
  const [audience, setAudience] = useState<Audience>('Todos');
  const [garment, setGarment] = useState<Garment>('Todas as peças');
  const [brand, setBrand] = useState('Todas as marcas');
  const [sort, setSort] = useState('relevance');
  const [query, setQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedAudience = params.get('publico') as Audience | null;
    const requestedGarment = params.get('peca') as Garment | null;
    if (requestedAudience && audiences.includes(requestedAudience)) setAudience(requestedAudience);
    if (requestedGarment && garments.includes(requestedGarment)) setGarment(requestedGarment);
  }, []);

  function updateSelection(nextAudience: Audience, nextGarment = garment) {
    setAudience(nextAudience);
    const params = new URLSearchParams(window.location.search);
    if (nextAudience === 'Todos') params.delete('publico'); else params.set('publico', nextAudience);
    if (nextGarment === 'Todas as peças') params.delete('peca'); else params.set('peca', nextGarment);
    window.history.replaceState(null, '', `${window.location.pathname}${params.toString() ? `?${params}` : ''}`);
  }

  function updateGarment(nextGarment: Garment) {
    setGarment(nextGarment);
    const params = new URLSearchParams(window.location.search);
    if (audience === 'Todos') params.delete('publico'); else params.set('publico', audience);
    if (nextGarment === 'Todas as peças') params.delete('peca'); else params.set('peca', nextGarment);
    window.history.replaceState(null, '', `${window.location.pathname}${params.toString() ? `?${params}` : ''}`);
  }

  const apparelProducts = useMemo(() => products.filter((product) => matchesCategoryLabel(product, 'Vestuário') && product.category !== 'Tênis'), []);
  const brands = useMemo(() => ['Todas as marcas', ...Array.from(new Set(apparelProducts.map((product) => product.brand).filter((value): value is string => Boolean(value)))).sort((a, b) => a.localeCompare(b, 'pt-BR'))], [apparelProducts]);
  const info = audienceInfo[audience];

  const filteredProducts = useMemo(() => {
    const term = normalized(query.trim());
    const result = apparelProducts.filter((product) => {
      if (audience !== 'Todos' && audienceOf(product.name) !== audience) return false;
      if (garment !== 'Todas as peças' && garmentOf(product.name) !== garment) return false;
      if (brand !== 'Todas as marcas' && product.brand !== brand) return false;
      if (term && ![product.name, product.brand, product.sku].filter(Boolean).some((value) => normalized(String(value)).includes(term))) return false;
      return true;
    });
    if (sort === 'price-asc') result.sort((a, b) => (a.promotionalPrice ?? a.price) - (b.promotionalPrice ?? b.price));
    if (sort === 'price-desc') result.sort((a, b) => (b.promotionalPrice ?? b.price) - (a.promotionalPrice ?? a.price));
    if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return result;
  }, [apparelProducts, audience, brand, garment, query, sort]);

  return <section aria-label="Catálogo de vestuário">
    <section className="category-hero mb-10 overflow-hidden border border-black bg-white md:mb-14">
      <div className="relative min-h-[360px] overflow-hidden bg-[#242321] md:min-h-[450px]">
        <Image src={info.image} alt={`Editorial Ollits — ${audience}`} fill sizes="(max-width: 768px) 100vw, 1200px" className="object-cover opacity-75" priority={audience === 'Todos'} />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-black/10" />
        <div className="relative z-10 flex min-h-[360px] max-w-2xl flex-col justify-between p-7 text-white md:min-h-[450px] md:p-12">
          <div><p className="eyebrow text-[var(--acid)]">{info.eyebrow}</p><h1 className="display mt-4 text-6xl uppercase leading-[.76] sm:text-7xl md:text-9xl">{info.title}</h1><p className="mt-6 max-w-lg text-sm leading-relaxed text-white/75">{info.description}</p></div>
          <p className="mt-8 border-t border-white/25 pt-4 text-[10px] font-black uppercase tracking-[.12em] text-white/65">{info.detail} / Ollits Skate Shop</p>
        </div>
      </div>
    </section>

    <div className="mb-8 border-y border-black py-5"><p className="mb-3 text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">Escolha seu caminho</p><div className="flex gap-2 overflow-x-auto pb-1">{audiences.map((item) => <button key={item} type="button" onClick={() => updateSelection(item)} className={`shrink-0 border border-black px-4 py-3 text-[10px] font-black uppercase transition ${audience === item ? 'bg-[var(--accent)] text-white' : 'bg-white hover:bg-black hover:text-white'}`} aria-pressed={audience === item}>{item}</button>)}</div></div>

    <div className="mb-4 flex items-center justify-between gap-3"><p className="text-[11px] font-black uppercase tracking-widest">{filteredProducts.length} produtos</p><button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} className={`rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-widest ${filtersOpen ? 'border-black bg-black text-white' : 'border-black bg-white'}`}>Filtrar</button></div>{filtersOpen ? <><div className="mb-6 grid gap-3 md:grid-cols-[1fr_220px_190px]"><label className="sr-only" htmlFor="apparel-search">Buscar no vestuário</label><input id="apparel-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar camiseta, calça, marca..." className="min-w-0 border border-black bg-white px-4 py-3 text-sm outline-none placeholder:text-black/40 focus:ring-2 focus:ring-[var(--accent)]" /><label className="sr-only" htmlFor="apparel-brand">Filtrar marca</label><select id="apparel-brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="border border-black bg-white px-3 py-3 text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-[var(--accent)]">{brands.map((item) => <option key={item}>{item}</option>)}</select><label className="sr-only" htmlFor="apparel-sort">Ordenar vestuário</label><select id="apparel-sort" value={sort} onChange={(event) => setSort(event.target.value)} className="border border-black bg-white px-3 py-3 text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-[var(--accent)]"><option value="relevance">Relevância</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option><option value="name">Nome A–Z</option></select></div>

    <div className="mb-7"><div className="mb-3 flex items-center justify-between gap-3"><p className="text-[10px] font-black uppercase tracking-widest">Navegue por peça</p><span className="text-[9px] font-bold uppercase text-black/45">{filteredProducts.length} resultados</span></div><div className="flex gap-2 overflow-x-auto pb-1">{garments.map((item) => <button key={item} type="button" onClick={() => updateGarment(item)} className={`shrink-0 rounded-full border border-black px-4 py-2 text-[10px] font-black uppercase transition ${garment === item ? 'bg-black text-white' : 'bg-white hover:bg-[var(--accent)] hover:text-white'}`} aria-pressed={garment === item}>{item}</button>)}</div></div>

    </> : null}
    {filteredProducts.length === 0 ? <div className="border border-black bg-white p-8"><p className="text-xs font-black uppercase tracking-widest">Nenhuma peça encontrada</p><p className="mt-3 text-sm text-black/65">Tente outro público, tipo de peça, marca ou termo de busca.</p></div> : <div className="catalog-grid grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
  </section>;
}
