'use client';

import { PixMark } from './pix-mark';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/cart-provider';
import { ResilientImage } from '@/components/resilient-image';
import { WhatsAppMark } from '@/components/whatsapp-mark';
import { defaultVariants, formatBRL } from '@/lib/money';
import type { ParentKit } from '@/lib/parents';
import { whatsappUrl } from '@/lib/whatsapp';

export function ParentKitCard({ kit, featured = false }: { kit: ParentKit; featured?: boolean }) {
  const { add } = useCart();
  const router = useRouter();
  const cover = kit.items[0]?.images[0];

  function addKitToCart() {
    kit.items.forEach((item) => add(item, defaultVariants(item)));
    router.push('/carrinho');
  }

  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl border border-black/10 ${featured ? 'bg-[#242321] text-white' : 'bg-white'}`}>
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-white">
        {cover && <ResilientImage src={cover.src} alt={kit.items[0].name} fill sizes="(max-width:768px) 92vw,33vw" className="object-contain p-3" />}
        {featured && <span className="absolute left-2.5 top-2.5 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-white">Recomendado</span>}
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="display text-2xl uppercase leading-none">{kit.name}</h3>
        <p className={`mt-1.5 text-xs font-semibold leading-snug ${featured ? 'text-white/80' : 'text-black/70'}`}>{kit.tagline}</p>
        <ul className={`mt-2.5 space-y-1 border-t pt-2.5 text-xs ${featured ? 'border-white/15' : 'border-black/10'}`}>
          {kit.items.map((item) => (
            <li key={item.id}>
              <Link href={`/produto/${item.id}`} className="font-medium underline-offset-4 hover:underline">✓ {item.name}</Link>
            </li>
          ))}
        </ul>
        {kit.missingNote && <p className="mt-2 text-[11px] font-semibold text-[var(--accent)]">{kit.missingNote}</p>}
        <div className="mt-auto pt-3">
          {kit.discount > 0 && <p className={`text-[11px] leading-none line-through ${featured ? 'text-white/45' : 'text-black/40'}`}>{formatBRL(kit.subtotal)} avulso</p>}
          <p className="mt-1 text-xl font-black leading-none">{formatBRL(kit.total)} <PixMark size={16} /> <span className={`text-[11px] font-bold ${featured ? 'text-white/55' : 'text-black/50'}`}>no Pix</span></p>
          <p className={`mt-1 text-[11px] leading-none ${featured ? 'text-white/55' : 'text-black/50'}`}>ou até 6x de {formatBRL(Math.ceil((kit.total * 100) / 6) / 100)} no cartão{kit.total >= 299 ? ' · frete grátis' : ''}</p>
          <div className="mt-3 flex items-stretch gap-1.5">
            <button type="button" onClick={addKitToCart} className="min-w-0 flex-1 rounded-full bg-[var(--accent)] px-3 py-2.5 text-xs font-black uppercase tracking-wide text-white transition hover:bg-black">
              Adicionar kit
            </button>
            <a href={whatsappUrl(`Olá, Ollits! Quero ajuda para escolher o ${kit.name} para meu filho(a). Pode me orientar no tamanho?`)} target="_blank" rel="noreferrer" aria-label={`Tirar dúvida sobre ${kit.name} no WhatsApp`} className="whatsapp-button inline-flex w-10 shrink-0 items-center justify-center rounded-full">
              <WhatsAppMark size={17} />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
