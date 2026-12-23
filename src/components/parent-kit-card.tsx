'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/cart-provider';
import { ResilientImage } from '@/components/resilient-image';
import { getProductPrice } from '@/data/catalog';
import { defaultVariants, formatBRL, type ParentKit } from '@/lib/parents';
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
    <article className={`flex flex-col border border-black ${featured ? 'bg-[#242321] text-white' : 'bg-white'}`}>
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#ebe9e2]">
        {cover && <ResilientImage src={cover.src} alt={kit.items[0].name} fill sizes="(max-width:768px) 100vw,33vw" className="object-contain p-6" />}
        {featured && <span className="absolute left-3 top-3 bg-[var(--accent)] px-2 py-1 text-[9px] font-black uppercase tracking-widest text-white">Recomendado para começar</span>}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="display text-4xl uppercase leading-[.85]">{kit.name}</h3>
        <p className={`mt-3 text-sm font-bold leading-relaxed ${featured ? 'text-white/85' : 'text-black/75'}`}>{kit.tagline}</p>
        <p className={`mt-2 text-xs leading-relaxed ${featured ? 'text-white/60' : 'text-black/55'}`}>{kit.forWho}</p>
        <ul className={`mt-4 space-y-2 border-t pt-4 text-xs ${featured ? 'border-white/15' : 'border-black/10'}`}>
          {kit.items.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-3">
              <Link href={`/produto/${item.id}`} className="font-semibold underline-offset-4 hover:underline">{item.name}</Link>
              <span className="shrink-0 font-black">{formatBRL(getProductPrice(item))}</span>
            </li>
          ))}
        </ul>
        {kit.missingNote && <p className="mt-3 text-xs font-semibold text-[var(--accent)]">{kit.missingNote}</p>}
        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className={`text-[10px] font-black uppercase tracking-widest ${featured ? 'text-white/50' : 'text-black/45'}`}>Kit completo</p>
            {kit.discount > 0 && <p className={`text-xs font-semibold line-through ${featured ? 'text-white/45' : 'text-black/40'}`}>{formatBRL(kit.subtotal)} avulso</p>}
            <p className="text-2xl font-black">{formatBRL(kit.total)}</p>
            {kit.discount > 0 && <p className="text-[11px] font-black text-[var(--accent)]">Você economiza {formatBRL(kit.discount)} no kit (aplicado na sacola)</p>}
            <p className={`text-[11px] ${featured ? 'text-white/55' : 'text-black/50'}`}>ou até 6x de {formatBRL(Math.ceil((kit.total * 100) / 6) / 100)} · Pix disponível{kit.total >= 299 ? ' · frete grátis' : ''}</p>
          </div>
        </div>
        <button type="button" onClick={addKitToCart} className="mt-5 w-full bg-[var(--accent)] px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-black">
          Adicionar kit à sacola ↗
        </button>
        <a href={whatsappUrl(`Olá, Ollits! Quero ajuda para escolher o ${kit.name} para meu filho(a). Pode me orientar no tamanho?`)} target="_blank" rel="noreferrer" className={`mt-3 text-center text-[10px] font-black uppercase underline underline-offset-4 ${featured ? 'text-white/70' : 'text-black/60'}`}>
          Tirar dúvida no WhatsApp
        </a>
      </div>
    </article>
  );
}
