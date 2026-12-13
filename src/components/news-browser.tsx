'use client';

import { useMemo, useState } from 'react';
import { ResilientImage } from '@/components/resilient-image';
import { editorialNews, newsCategories, type NewsCategory } from '@/data/editorial-news';

export function NewsBrowser() {
  const [selected, setSelected] = useState<NewsCategory | 'Todas'>('Todas');
  const filtered = useMemo(() => selected === 'Todas' ? editorialNews : editorialNews.filter((item) => item.category === selected), [selected]);

  return <>
    <div className="mb-8 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Filtrar notícias por assunto">{(['Todas', ...newsCategories] as const).map((category) => <button key={category} type="button" role="tab" aria-selected={selected === category} onClick={() => setSelected(category)} className={`whitespace-nowrap border px-4 py-3 text-[10px] font-black uppercase tracking-wider transition ${selected === category ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-black/15 bg-white hover:border-[var(--accent)] hover:text-[var(--accent)]'}`}>{category}</button>)}</div>
    <div className="grid gap-5 md:grid-cols-2">{filtered.map((item) => <article id={item.slug} key={item.slug} className="group overflow-hidden border border-black/10 bg-white"><div className="relative aspect-[16/9] overflow-hidden bg-[#dedbd1]"><ResilientImage src={item.image} alt="" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" /></div><div className="p-6"><div className="flex items-center justify-between gap-3"><span className="eyebrow text-[var(--accent)]">{item.category}</span><time className="text-[10px] font-bold uppercase text-black/45" dateTime={item.publishedAt}>{item.displayDate}</time></div><h2 className="mt-4 text-2xl font-black uppercase leading-[.95] tracking-tight">{item.title}</h2><p className="mt-4 text-sm leading-relaxed text-black/65">{item.summary}</p><div className="mt-6 border-t border-black/10 pt-4"><p className="text-[10px] font-black uppercase tracking-wider">Fonte: {item.sourceName}</p>{item.relatedNames && <p className="mt-2 text-xs text-black/50">Em foco: {item.relatedNames.join(' · ')}</p>}{item.sourceUrl.startsWith('/') ? <a href={item.sourceUrl} className="mt-4 inline-block text-[10px] font-black uppercase underline underline-offset-4">{item.readingLabel} ↗</a> : <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-[10px] font-black uppercase underline underline-offset-4">{item.readingLabel} ↗</a>}</div></div></article>)}</div>
    {filtered.length === 0 && <div className="border border-dashed border-black/20 bg-white p-10 text-center"><p className="eyebrow text-[var(--accent)]">Radar Ollits</p><p className="mt-3 text-sm text-black/60">Ainda não temos uma pauta verificada nesta editoria. A gente prefere esperar a informação certa a inventar manchete.</p></div>}
  </>;
}
