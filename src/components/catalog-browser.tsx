'use client';

import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/components/product-card';
import { products } from '@/data/products';
import { filterCategories } from '@/data/catalog-schema';
import { matchesCategoryLabel } from '@/data/catalog';
import { matchesParentFilter, parentFilterOptions, type ParentFilter } from '@/lib/parent-filters';

const categoryLabels = ['Todos', ...filterCategories] as const;

export function CatalogBrowser({ initialCategory = 'Todos', showCategoryFilters = true, initialQuery = '' }: { initialCategory?: (typeof categoryLabels)[number]; showCategoryFilters?: boolean; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [parentFilter, setParentFilter] = useState<ParentFilter>('todos');
  const [category, setCategory] = useState<(typeof categoryLabels)[number]>(initialCategory);
  const [brand, setBrand] = useState('Todas as marcas');
  const [availability, setAvailability] = useState(false);
  const [sort, setSort] = useState('relevance');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [variantValue, setVariantValue] = useState('Todos os tamanhos e cores');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get('categoria');
    if (requestedCategory && categoryLabels.includes(requestedCategory as (typeof categoryLabels)[number])) {
      setCategory(requestedCategory as (typeof categoryLabels)[number]);
    }
    const requestedQuery = params.get('q');
    if (requestedQuery) setQuery(requestedQuery);
    const requestedBrand = params.get('marca');
    if (requestedBrand) setBrand(requestedBrand);
    const requestedFilter = params.get('para');
    if (requestedFilter && parentFilterOptions.some((option) => option.value === requestedFilter)) {
      setParentFilter(requestedFilter as ParentFilter);
    }
  }, [initialCategory]);

  const brands = useMemo(() => ['Todas as marcas', ...Array.from(new Set(products.map((p) => p.brand).filter((value): value is string => Boolean(value))).values()).sort((a, b) => a.localeCompare(b, 'pt-BR'))], []);

  const variantOptions = useMemo(() => ['Todos os tamanhos e cores', ...Array.from(new Set(products.flatMap((product) => product.variants.map((variant) => variant.value).filter(Boolean))).values()).sort((a, b) => a.localeCompare(b, 'pt-BR'))], []);

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    const result = products.filter((product) => {
      const matchesCategory = matchesCategoryLabel(product, category);
      if (!matchesCategory) return false;
      if (!matchesParentFilter(product, parentFilter)) return false;
      if (brand !== 'Todas as marcas' && product.brand !== brand) return false;
      if (availability && !product.available) return false;
      const productPrice = product.promotionalPrice ?? product.price;
      if (minPrice && productPrice < Number(minPrice)) return false;
      if (maxPrice && productPrice > Number(maxPrice)) return false;
      if (variantValue !== 'Todos os tamanhos e cores' && !product.variants.some((variant) => variant.value === variantValue && variant.available)) return false;
      if (!normalized) return true;
      return [product.name, product.brand, product.category, product.subcategory, product.sku]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase('pt-BR').includes(normalized));
    });
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return result;
  }, [availability, brand, category, maxPrice, minPrice, parentFilter, query, sort, variantValue]);

  const activeFilters = [brand !== 'Todas as marcas', availability, Boolean(minPrice), Boolean(maxPrice), variantValue !== 'Todos os tamanhos e cores', parentFilter !== 'todos', Boolean(query.trim())].filter(Boolean).length;
  const clearFilters = () => { setQuery(''); setBrand('Todas as marcas'); setAvailability(false); setSort('relevance'); setMinPrice(''); setMaxPrice(''); setVariantValue('Todos os tamanhos e cores'); setParentFilter('todos'); };

  return (
    <section id="catalogo" aria-label="Catálogo de produtos">
      {/* Produtos primeiro: uma linha enxuta, filtros recolhidos no botão. */}
      <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-black pb-3">
        <p className="text-[11px] font-black uppercase tracking-widest">{filteredProducts.length} {filteredProducts.length === 1 ? 'produto' : 'produtos'}</p>
        {category !== 'Todos' ? <button type="button" onClick={() => setCategory('Todos')} className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-[11px] font-bold text-white" aria-label={`Remover filtro ${category}`}>{category} ✕</button> : null}
        <div className="ml-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="catalog-sort">Ordenar produtos</label>
          <select id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value)} className="border border-black/25 bg-white px-2.5 py-2 text-[11px] font-bold uppercase outline-none focus:ring-2 focus:ring-[var(--accent)]">
            <option value="relevance">Relevância</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option><option value="name">Nome A–Z</option>
          </select>
          <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} className={`rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-widest transition ${filtersOpen ? 'border-black bg-black text-white' : 'border-black bg-white text-black'}`}>
            Filtrar{activeFilters ? ` (${activeFilters})` : ''}
          </button>
        </div>
      </div>

      {filtersOpen ? (
        <div className="mb-6 rounded-2xl border border-black/10 bg-white p-4" aria-label="Filtros">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="sr-only" htmlFor="catalog-search">Buscar produtos</label>
            <input id="catalog-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar produto ou marca" className="min-w-0 border border-black/25 bg-white px-3.5 py-2.5 text-sm outline-none placeholder:text-black/40 focus:ring-2 focus:ring-[var(--accent)]" />
            <label className="sr-only" htmlFor="catalog-brand">Filtrar por marca</label>
            <select id="catalog-brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="border border-black/25 bg-white px-3 py-2.5 text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-[var(--accent)]">{brands.map((item) => <option key={item} value={item}>{item}</option>)}</select>
            <label className="border border-black/25 bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-widest">Preço até<input type="number" min="0" inputMode="decimal" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Sem limite" className="w-full bg-transparent text-sm font-normal normal-case outline-none" /></label>
            <label className="border border-black/25 bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-widest">Tamanho ou cor<select value={variantValue} onChange={(event) => setVariantValue(event.target.value)} className="w-full bg-transparent text-xs font-normal normal-case outline-none"><option value="Todos os tamanhos e cores">Todos</option>{variantOptions.slice(1).map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-[11px] font-bold uppercase"><input type="checkbox" checked={availability} onChange={(event) => setAvailability(event.target.checked)} className="accent-[var(--accent)]" /> Apenas disponíveis</label>
          {showCategoryFilters ? (
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-black/55">Categoria</p>
              <div className="flex flex-wrap gap-1.5" aria-label="Filtrar por categoria">
                {categoryLabels.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full border px-3 py-1.5 text-[12px] font-bold transition ${category === item ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-black/25 bg-white text-black hover:border-black'}`} aria-pressed={category === item}>{item}</button>)}
              </div>
            </div>
          ) : null}
          <div className="mt-4">
            <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-black/55">Comprando para seu filho?</p>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {parentFilterOptions.map((option) => (
                <button key={option.value} type="button" onClick={() => setParentFilter(option.value)} aria-pressed={parentFilter === option.value} title={option.hint} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition ${parentFilter === option.value ? 'border-black bg-black text-white' : 'border-black/25 bg-white text-black hover:border-black'}`}>
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 flex gap-3 border-t border-black/10 pt-3">
            <button type="button" onClick={() => setFiltersOpen(false)} className="btn-primary rounded-full px-5 py-2.5 text-[11px] font-black uppercase tracking-widest">Ver {filteredProducts.length} produtos</button>
            <button type="button" onClick={clearFilters} className="text-[11px] font-bold uppercase underline">Limpar filtros</button>
          </div>
        </div>
      ) : null}

      {filteredProducts.length === 0 ? <div className="border border-black bg-white p-8"><p className="text-xs font-black uppercase tracking-widest">Nenhum resultado</p><p className="mt-3 text-sm text-black/65">Tente outro termo ou remova algum filtro.</p></div> : <div key={`${category}-${brand}-${query}-${sort}-${availability}-${parentFilter}`} className="catalog-grid catalog-grid-compact grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
    </section>
  );
}
