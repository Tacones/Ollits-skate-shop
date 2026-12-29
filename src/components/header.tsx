'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/components/cart-provider';
import { whatsappUrl } from '@/lib/whatsapp';

/** Menu pela jornada do pai primeiro, peças depois. */
const journeyLinks: Array<[string, string]> = [
  ['Primeiro skate', '/#comece-aqui'],
  ['5 a 7 anos', '/primeiro-skate/5-a-7-anos'],
  ['8 a 11 anos', '/primeiro-skate/8-a-11-anos'],
  ['12 anos ou mais', '/primeiro-skate/12-anos-ou-mais'],
  ['Kits', '/#kits'],
  ['Shapes', '/loja?categoria=Shapes'],
  ['Trucks', '/loja?categoria=Trucks'],
  ['Rodas', '/loja?categoria=Rodas'],
  ['Proteção', '/loja?q=capacete'],
  ['Monte seu skate', '/monte-seu-skate'],
  ['Guia de tamanho', '/guia'],
];

function SearchForm({ id, className = '' }: { id: string; className?: string }) {
  return (
    <form action="/loja" method="get" role="search" className={className}>
      <label className="sr-only" htmlFor={id}>Buscar na Ollits</label>
      <div className="flex overflow-hidden rounded-full border border-black/25 bg-white focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/30">
        <input
          id={id}
          name="q"
          type="search"
          placeholder="Buscar skate, shape, capacete…"
          className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm outline-none placeholder:text-black/40"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-white transition hover:bg-black"
          aria-label="Buscar"
        >
          Buscar
        </button>
      </div>
    </form>
  );
}

export function Header() {
  const { count } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur">
      {/* Faixa preta: frete grátis. Faixa vermelha: cupom. */}
      <div className="bg-black text-white">
        <p className="container-ollits py-1.5 text-center text-[11px] font-bold tracking-wide sm:text-xs">
          FRETE GRÁTIS PARA TODO O BRASIL NAS COMPRAS ACIMA DE R$ 299
        </p>
      </div>
      <div className="bg-[var(--accent)] text-white">
        <p className="container-ollits py-1.5 text-center text-[11px] font-bold tracking-wide sm:text-xs">
          10% OFF NA PRIMEIRA COMPRA · CUPOM OLLITS10
        </p>
      </div>

      {/* Grid 1fr/auto/1fr: menu à esquerda, logo centralizada de verdade, ações à direita. */}
      <div className="container-ollits grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-3 justify-self-start">
          <button
            type="button"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="shrink-0 rounded-full border border-black/20 px-4 py-2.5 text-sm font-bold transition hover:border-black"
          >
            {open ? 'Fechar' : 'Menu'}
          </button>
          <SearchForm id="header-search-desktop" className="hidden min-w-0 max-w-sm flex-1 lg:block" />
        </div>

        <Link href="/" aria-label="Ollits Skate Shop - início" className="justify-self-center">
          <Image
            src="/ollits-logo.png"
            alt="Ollits Skate Shop"
            width={500}
            height={308}
            priority
            className="aspect-[500/308] h-auto w-[132px] object-cover object-top mix-blend-multiply sm:w-[156px] lg:w-[178px]"
          />
        </Link>

        <div className="flex shrink-0 items-center gap-2 justify-self-end">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full border border-black/20 px-4 py-2.5 text-sm font-bold transition hover:border-black xl:block"
          >
            WhatsApp
          </a>
          <Link
            href="/cadastro"
            className="hidden rounded-full border border-black/20 px-4 py-2.5 text-sm font-bold transition hover:border-black sm:block"
          >
            Entrar
          </Link>
          <Link
            href="/carrinho"
            className="rounded-full bg-black px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--accent)]"
            aria-label={`Sacola com ${count} ${count === 1 ? 'item' : 'itens'}`}
          >
            Sacola ({count})
          </Link>
        </div>
      </div>

      <div className="container-ollits pb-3 lg:hidden">
        <SearchForm id="header-search-mobile" />
      </div>

      <nav aria-label="Categorias e ajuda para pais" className="border-t border-black/10 bg-[#faf9f6]">
        <div className="container-ollits flex items-center gap-1 overflow-x-auto py-2 lg:justify-center">
          {journeyLinks.map(([label, href]) => {
            const base = href.split('?')[0].split('#')[0];
            const active = pathname === base && !href.includes('#') && !href.includes('?');
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition hover:bg-black hover:text-white ${active ? 'bg-black text-white' : 'text-black/75'}`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {open && (
        <div className="border-t border-black/10 bg-white">
          <nav className="container-ollits grid py-2 lg:grid-cols-2 lg:gap-x-10" aria-label="Menu completo">
            {journeyLinks.map(([label, href]) => (
              <Link
                key={label}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-black/10 py-3.5 text-sm font-bold"
              >
                {label}<span aria-hidden>→</span>
              </Link>
            ))}
            <Link href="/cadastro" onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-black/10 py-3.5 text-sm font-bold">
              Entrar ou cadastrar<span aria-hidden>→</span>
            </Link>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between py-3.5 text-sm font-bold text-[var(--accent)]"
            >
              Falar com a Ollits no WhatsApp<span aria-hidden>→</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
