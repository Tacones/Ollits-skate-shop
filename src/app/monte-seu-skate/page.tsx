'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getProductPrice, products } from '@/data/catalog';
import { builderPresets, defaultVariants, formatBRL } from '@/lib/parents';
import { useCart } from '@/components/cart-provider';

const groups = [
  { label: 'Shape (a tábua)', category: 'Shapes' as const },
  { label: 'Trucks (os eixos)', category: 'Trucks' as const },
  { label: 'Rodas', category: 'Rodas' as const },
  { label: 'Rolamentos', category: 'Rolamentos' as const },
  { label: 'Lixa', category: 'Lixa' as const },
  { label: 'Parafusos de base', category: 'Parafusos' as const },
];

function matches(category: (typeof groups)[number]['category'], productCategory: string, productName = '') {
  if (category === 'Shapes') return productCategory.startsWith('Shape ') && !/decorativo/i.test(productName);
  if (category === 'Lixa') return /^lixa/i.test(productName) && productCategory === 'Acessórios';
  if (category === 'Parafusos') return /parafuso de base|parafuso base/i.test(productName);
  if (category === 'Rodas') return productCategory === 'Rodas' && /^roda/i.test(productName);
  if (category === 'Rolamentos') return productCategory === 'Rolamentos' && /rolamentos? (abec|lyons|black sheep)/i.test(productName);
  return productCategory === category;
}

export default function MonteSeuSkatePage() {
  const router = useRouter();
  const { add } = useCart();
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);

  const options = useMemo(() => Object.fromEntries(
    groups.map((group) => [
      group.category,
      products
        .filter((product) => product.available && product.images[0] && matches(group.category, product.category, product.name))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    ]),
  ), []);

  const chosen = groups
    .map((group) => options[group.category]?.find((product) => product.id === selected[group.category]))
    .filter((product): product is (typeof products)[number] => Boolean(product));
  const total = useMemo(() => chosen.reduce((sum, product) => sum + getProductPrice(product), 0), [chosen]);
  const ready = chosen.length === groups.length;

  function choose(category: string, productId: string) {
    setAdded(false);
    setSelected((current) => ({ ...current, [category]: productId }));
  }

  function addSetupToCart() {
    if (!ready) return;
    chosen.forEach((product) => add(product, defaultVariants(product)));
    setAdded(true);
    router.push('/carrinho');
  }

  return (
    <div className="container-ollits py-14 md:py-24">
      <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-end">
        <div>
          <p className="eyebrow text-[var(--accent)]">Montador Ollits / 001</p>
          <h1 className="display mt-4 text-7xl uppercase leading-[.72] md:text-9xl">Monte<br />seu<br /><span className="text-[var(--accent)]">skate.</span></h1>
        </div>
        <p className="max-w-md text-lg leading-relaxed text-black/60">Escolha um componente de cada grupo. O total é atualizado na hora e, quando terminar, sua montagem vai direto para a sacola.</p>
      </div>

      {builderPresets().length > 0 && <section className="mt-14" aria-labelledby="presets-title"><h2 id="presets-title" className="display text-4xl uppercase leading-[.85] md:text-6xl">Não sabe escolher?<br />Comece por aqui</h2><p className="mt-3 max-w-xl text-sm leading-relaxed text-black/60">Três montagens prontas com peças reais e compatíveis, lixa e parafusos inclusos. <strong>Montamos, revisamos e enviamos pronto para andar.</strong> Depois é só ajustar o que quiser abaixo.</p><div className="mt-6 grid gap-4 md:grid-cols-3">{builderPresets().map((preset) => <article key={preset.slug} className="flex flex-col border border-black bg-white p-5"><h3 className="display text-4xl uppercase">{preset.name}</h3><p className="mt-2 text-xs leading-relaxed text-black/60">{preset.tagline}</p><ul className="mt-4 flex-1 space-y-1 text-xs text-black/65">{preset.items.map((item) => <li key={item.id}>• {item.name}</li>)}</ul><p className="mt-4 text-xl font-black">{formatBRL(preset.total)}</p><p className="text-[11px] text-black/50">ou até 6x de {formatBRL(Math.ceil((preset.total * 100) / 6) / 100)} · montagem inclusa</p><button type="button" onClick={() => { setAdded(false); setSelected(preset.selection); }} className="mt-4 w-full bg-[var(--accent)] px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-black">Usar esta montagem</button></article>)}</div></section>}
      <div className="mt-14 grid gap-5 md:grid-cols-2">
        {groups.map((group, index) => {
          const groupOptions = options[group.category] ?? [];
          return (
            <section key={group.category} className="border border-black bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-black uppercase">0{index + 1} / {group.label}</h2>
                <span className={`text-[10px] font-bold uppercase ${selected[group.category] ? 'text-[var(--acid)]' : 'text-black/40'}`}>
                  {selected[group.category] ? 'Selecionado' : `${groupOptions.length} opções`}
                </span>
              </div>
              <select
                aria-label={`Escolher ${group.label}`}
                value={selected[group.category] ?? ''}
                onChange={(event) => choose(group.category, event.target.value)}
                className="mt-6 w-full border border-black bg-[#f5f3ed] p-4 text-sm font-semibold"
              >
                <option value="">Selecionar componente</option>
                {groupOptions.map((product) => <option key={product.id} value={product.id}>{product.name} — R$ {getProductPrice(product).toFixed(2).replace('.', ',')}</option>)}
              </select>
              {groupOptions.length === 0 && <p className="mt-3 text-xs text-[var(--accent)]">Nenhum componente disponível nesta categoria.</p>}
            </section>
          );
        })}
      </div>

      <div className="mt-7 flex flex-col justify-between gap-6 border border-black bg-[var(--acid)] p-6 md:flex-row md:items-center md:p-8">
        <div>
          <p className="eyebrow">Total estimado</p>
          <p className="display mt-2 text-5xl">R$ {total.toFixed(2).replace('.', ',')}</p>
          <p className="mt-2 text-xs font-bold text-black/60">{chosen.length} de {groups.length} componentes escolhidos · montamos e enviamos pronto</p>
        </div>
        <div className="flex flex-col items-stretch gap-3">
          <button type="button" disabled={!ready} onClick={addSetupToCart} className="bg-black px-7 py-4 text-[10px] font-black uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-35">
            {ready ? 'Adicionar setup à sacola ↗' : 'Falta escolher peça'}
          </button>
          {added && <p className="text-right text-[10px] font-black uppercase">Setup adicionado.</p>}
        </div>
      </div>
    </div>
  );
}
