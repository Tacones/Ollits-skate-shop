'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useCart } from '@/components/cart-provider';
import { whatsappUrl } from '@/lib/whatsapp';

const departments = [
  ['Shapes', 'Shapes'],
  ['Skates completos', 'Skate Completo'],
  ['Peças de skate', 'Acessórios'],
  ['Trucks', 'Trucks'],
  ['Rodas', 'Rodas'],
  ['Roupas', 'Vestuário'],
  ['Tênis', 'Tênis'],
];

function categoryHref(category: string) {
  if (category === 'Vestuário') return '/vestuario';
  if (category === 'Tênis') return '/tenis';
  if (category === 'Trucks') return '/trucks';
  return `/loja?categoria=${encodeURIComponent(category)}`;
}

export function Header() {
  const { count } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const showDepartments = pathname === '/' || pathname.startsWith('/loja') || pathname.startsWith('/trucks') || pathname.startsWith('/tenis') || pathname.startsWith('/vestuario') || pathname.startsWith('/monte-seu-skate') || pathname.startsWith('/produto/');

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/loja?busca=${encodeURIComponent(term)}` : '/loja');
  }

  return <header className="relative z-50 border-b border-black/10 bg-white md:sticky md:top-0">
    <div className="bg-[#171614] py-2 text-center text-[10px] font-black uppercase tracking-[.16em] text-white">10% na primeira compra · use o cupom OLLITS10 · entregas para todo o Brasil</div>
    <div className="container-ollits flex min-h-[88px] items-center gap-4 py-3">
      <Link href="/" aria-label="Ollits Skate Shop - início" className="block shrink-0"><Image src="/ollits-logo.png" alt="Ollits Skate Shop" width={136} height={102} priority className="h-[68px] w-[112px] object-contain sm:h-[78px] sm:w-[136px]" /></Link>
      <form onSubmit={submitSearch} className="hidden min-w-0 flex-1 md:flex" role="search"><label htmlFor="header-search" className="sr-only">Buscar produtos</label><input id="header-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="O que você está procurando?" className="h-11 min-w-0 flex-1 border border-black/25 bg-[#f7f6f1] px-4 text-sm outline-none placeholder:text-black/45 focus:border-[var(--accent)]" /><button type="submit" className="h-11 border border-l-0 border-black bg-black px-5 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--accent)]">Buscar</button></form>
      <div className="ml-auto flex items-center gap-2 text-[10px] font-black uppercase"><a href={whatsappUrl()} target="_blank" rel="noreferrer" className="hidden border border-black px-3 py-3 hover:bg-[#168c45] hover:text-white lg:block">WhatsApp</a><Link href="/carrinho" className="border border-black px-3 py-3 hover:bg-[var(--accent)] hover:text-white">Sacola ({count})</Link><button type="button" aria-label="Abrir menu" aria-expanded={open} onClick={() => setOpen(!open)} className="border border-black px-3 py-3 lg:hidden">{open ? '×' : 'Menu'}</button></div>
    </div>
    <div className="border-y border-black bg-[#f1f0e9] md:hidden"><form onSubmit={submitSearch} className="container-ollits flex py-3" role="search"><label htmlFor="mobile-search" className="sr-only">Buscar produtos</label><input id="mobile-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar produto, marca ou SKU" className="h-10 min-w-0 flex-1 border border-black/25 bg-white px-3 text-sm outline-none" /><button type="submit" className="h-10 border border-l-0 border-black bg-black px-4 text-[10px] font-black uppercase text-white">Buscar</button></form></div>
    {showDepartments && <nav className="border-t border-black bg-[#242321] text-white" aria-label="Departamentos"><div className="container-ollits flex items-center gap-6 overflow-x-auto py-3 text-[9px] font-black uppercase tracking-[.14em] lg:justify-center">{departments.map(([label, category]) => <Link key={category} href={categoryHref(category)} className="whitespace-nowrap transition hover:text-[var(--acid)]">{label}</Link>)}</div></nav>}
    {open && <div className="border-t border-black bg-white p-5 lg:hidden"><nav className="grid gap-1 text-sm font-black uppercase"><a href={whatsappUrl()} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="border-b border-black/10 py-4 text-[#168c45]">Falar com a Ollits<span className="float-right">↗</span></a>{[['Loja', '/loja'], ['Skates completos', '/loja?categoria=Skate%20Completo'], ['Monte seu skate', '/monte-seu-skate'], ['Cultura', '/culture']].map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-black/10 py-4">{label}<span className="float-right">↗</span></Link>)}</nav></div>}
  </header>;
}
