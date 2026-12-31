'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/components/cart-provider';
import { CartIcon } from '@/components/cart-icon';
import { ollitsLogoSrc } from '@/components/logo-data';
import { whatsappUrl } from '@/lib/whatsapp';
import { categoryGroups } from '@/data/catalog-schema';

/** Menu pela jornada do pai primeiro, peças depois. */
// Ordem padronizada (fornecedor Osso + concorrentes), didática p/ pais:
// jornada por idade na frente, Feminino visível, depois as categorias
// principais Skate/Vestuário (com subcategorias) e ajuda no fim.
// Shapes/Trucks/Rodas vivem dentro de Skate — sem duplicar no topo.
const journeyLinks: Array<[string, string]> = [
  ['Primeiro skate', '/#comece-aqui'],
  ['Feminino', '/feminino'],
  ['Masculino', '/masculino'],
  ['5 a 7 anos', '/primeiro-skate/5-a-7-anos'],
  ['8 a 11 anos', '/primeiro-skate/8-a-11-anos'],
  ['12 anos ou mais', '/primeiro-skate/12-anos-ou-mais'],
  ['Kits', '/#kits'],
  ['Proteção', '/loja?q=capacete'],
];
const helpLinks: Array<[string, string]> = [
  ['Monte seu skate', '/monte-seu-skate'],
  ['Guia de tamanho', '/guia'],
];

function SkaterMark() {
  return (
    <svg className="cat-skater" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="13.5" cy="4" r="2" fill="currentColor" />
      <path d="M12.5 6.5 9 11l3.5 2 1 4M9 11l-4 1.5M12.5 8l4-1.5M12.5 13l5 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 20.5h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="22" r="1" fill="currentColor" /><circle cx="16" cy="22" r="1" fill="currentColor" />
    </svg>
  );
}

function SearchForm({ id, className = '' }: { id: string; className?: string }) {
  return (
    <form action="/loja" method="get" role="search" className={className}>
      <label className="sr-only" htmlFor={id}>Buscar na Ollits</label>
      <div className="flex overflow-hidden rounded-full border border-black/25 bg-white focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/30">
        <input
          id={id}
          name="q"
          type="search"
          placeholder="Buscar na loja…"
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
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  return (
    <>
    <header className="border-b border-black/10 bg-white lg:sticky lg:top-0 lg:z-50">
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
            src={ollitsLogoSrc}
            alt="Ollits Skate Shop"
            width={540}
            height={540}
            priority
            className="h-auto w-[112px] object-contain mix-blend-multiply sm:w-[128px] lg:w-[144px]"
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
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 sm:gap-2 sm:px-3 sm:py-2 sm:text-sm"
            aria-label={`Sacola com ${count} ${count === 1 ? 'item' : 'itens'}`}
          >
            <CartIcon className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" />
            <span>Sacola</span>
            <span aria-hidden="true" className="grid min-h-4 min-w-4 place-items-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-black leading-none text-white ring-1 ring-white/70 sm:min-h-5 sm:min-w-5 sm:text-[11px]">
              {count}
            </span>
          </Link>
        </div>
      </div>

      <div className="container-ollits pb-3 lg:hidden">
        <SearchForm id="header-search-mobile" />
      </div>

    </header>

      {/* No mobile só a faixa de categorias fica fixa: o cabeçalho alto
          (logo + busca) não cobre títulos ao rolar a página. */}
      <nav aria-label="Categorias e ajuda para pais" className="sticky top-0 z-40 border-b border-black/10 bg-[#faf9f6] lg:static">
        <div className="container-ollits flex items-center gap-1 overflow-x-auto py-2 lg:justify-center">
          {journeyLinks.slice(0, 3).map(([label, href]) => {
            const base = href.split('?')[0].split('#')[0];
            const active = pathname === base && !href.includes('#') && !href.includes('?');
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`cat-link group whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition hover:bg-[var(--accent)] hover:text-white active:bg-[var(--accent)] active:text-white ${active ? 'bg-[var(--accent)] text-white' : 'text-black/75'}`}
              >
                <SkaterMark />{label}
              </Link>
            );
          })}
          {categoryGroups.map((group) => (
            <button
              key={group.label}
              type="button"
              aria-expanded={openGroup === group.label}
              onClick={() => setOpenGroup(openGroup === group.label ? null : group.label)}
              className={`cat-link group whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition hover:bg-[var(--accent)] hover:text-white active:bg-[var(--accent)] active:text-white ${openGroup === group.label ? 'bg-[var(--accent)] text-white' : 'text-black/75'}`}
            >
              <SkaterMark />{group.label} <span aria-hidden>{openGroup === group.label ? '▴' : '▾'}</span>
            </button>
          ))}
          {journeyLinks.slice(3).map(([label, href]) => (
            <Link key={label} href={href} className="cat-link group whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold text-black/75 transition hover:bg-[var(--accent)] hover:text-white active:bg-[var(--accent)] active:text-white">
              <SkaterMark />{label}
            </Link>
          ))}
          {helpLinks.map(([label, href]) => (
            <Link key={label} href={href} className="cat-link group whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold text-black/75 transition hover:bg-[var(--accent)] hover:text-white active:bg-[var(--accent)] active:text-white">
              <SkaterMark />{label}
            </Link>
          ))}
        </div>
        {openGroup && (
          <div className="border-t border-black/10 bg-white">
            <div className="container-ollits grid grid-cols-2 gap-x-6 py-3 sm:grid-cols-3 lg:grid-cols-5">
              {categoryGroups.find((group) => group.label === openGroup)?.subcategories.map((subcategory) => (
                <Link
                  key={subcategory}
                  href={`/loja?categoria=${encodeURIComponent(subcategory)}`}
                  onClick={() => setOpenGroup(null)}
                  className="border-b border-black/5 py-2.5 text-sm font-semibold text-black/80 transition hover:text-[var(--accent)]"
                >
                  {subcategory}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {open && (
        <div className="border-t border-black/10 bg-white">
          <nav className="container-ollits grid py-2 lg:grid-cols-2 lg:gap-x-10" aria-label="Menu completo">
            {[...journeyLinks, ...helpLinks].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                onClick={() => setOpen(false)}
                className="cat-link group flex items-center justify-between border-b border-black/10 px-2 py-3.5 text-sm font-bold transition hover:bg-[var(--accent)] hover:text-white active:bg-[var(--accent)] active:text-white"
              >
                <span className="inline-flex items-center"><SkaterMark />{label}</span><span aria-hidden>→</span>
              </Link>
            ))}
            {categoryGroups.map((group) => (
              <div key={group.label} className="py-3 lg:col-span-2">
                <p className="text-[11px] font-black uppercase tracking-widest text-[var(--accent)]">{group.label}</p>
                <div className="mt-1 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
                  {group.subcategories.map((subcategory) => (
                    <Link
                      key={subcategory}
                      href={`/loja?categoria=${encodeURIComponent(subcategory)}`}
                      onClick={() => setOpen(false)}
                      className="border-b border-black/5 py-2.5 text-sm font-semibold text-black/80 transition hover:text-[var(--accent)]"
                    >
                      {subcategory}
                    </Link>
                  ))}
                </div>
              </div>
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
    </>
  );
}
