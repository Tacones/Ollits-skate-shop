'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/components/cart-provider';
import { getProductPrice } from '@/data/catalog';
import { cartDiscountCents, couponDiscountCents, formatBRL, isSafeKitEligible, isValidCep, quoteShipping, FREE_SHIPPING_THRESHOLD_CENTS } from '@/lib/checkout-pricing';

type PixResult = { orderId: string; qrCode: string; qrCodeBase64?: string; amount: string; status?: string; statusDetail?: string };

export default function CarrinhoPage() {
  const { lines, total, add, remove } = useCart();
  const [loading, setLoading] = useState(false);
  const [pixLoading, setPixLoading] = useState(false);
  const [error, setError] = useState('');
  const [pixOpen, setPixOpen] = useState(false);
  const [pix, setPix] = useState<PixResult | null>(null);
  const [payer, setPayer] = useState({ firstName: '', lastName: '', email: '', cpf: '' });
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [cep, setCep] = useState('');
  const subtotalCents = Math.round(total * 100);
  const discount = cartDiscountCents(appliedCoupon, subtotalCents, isSafeKitEligible(lines.map(({ product }) => product)));
  const shipping = quoteShipping(cep, subtotalCents - discount.cents);
  const finalTotalCents = subtotalCents - discount.cents + (shipping?.cents ?? 0);
  function applyCoupon() {
    const result = couponDiscountCents(couponInput, subtotalCents);
    if (!result.code) { setError('Cupom inválido. Confira o código e tente novamente.'); setAppliedCoupon(''); return; }
    setError(''); setAppliedCoupon(result.code);
  }
  function requireCep() {
    if (!isValidCep(cep)) { setError('Informe um CEP válido para calcular o frete antes do pagamento.'); return false; }
    return true;
  }

  async function startCheckout() {
    if (!requireCep()) return;
    setLoading(true); setError('');
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines.map(({ product, quantity, variantSelections, variant }) => ({ productId: product.id, quantity, variantIds: (variantSelections || (variant ? [variant] : [])).map((item) => item.id) })), coupon: appliedCoupon || undefined, cep }) });
      const d = await r.json() as { checkoutUrl?: string; error?: string };
      if (!r.ok || !d.checkoutUrl) throw new Error(d.error || 'Não foi possível iniciar o pagamento.');
      window.location.assign(d.checkoutUrl);
    } catch (e) { setError(e instanceof Error ? e.message : 'Erro ao iniciar checkout.'); setLoading(false); }
  }

  async function startPix(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!requireCep()) { setPixOpen(false); return; } setPixLoading(true); setError('');
    try {
      const r = await fetch('/api/pix', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines.map(({ product, quantity, variantSelections, variant }) => ({ productId: product.id, quantity, variantIds: (variantSelections || (variant ? [variant] : [])).map((item) => item.id) })), payer, coupon: appliedCoupon || undefined, cep }) });
      const d = await r.json() as PixResult & { error?: string };
      if (!r.ok || !d.qrCode) throw new Error(d.error || 'Não foi possível gerar o Pix.');
      setPix(d); setPixOpen(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Erro ao gerar Pix.'); }
    finally { setPixLoading(false); }
  }

  if (lines.length === 0) return <div className="container-ollits py-14 md:py-24"><p className="eyebrow text-[var(--accent)]">Compra fácil e segura</p><h1 className="display mt-3 text-7xl uppercase leading-[.72] md:text-9xl">Sua<br />sacola.</h1><div className="mt-14 border-y border-black py-20 text-center"><p className="display text-5xl uppercase">Nada por aqui.</p><p className="mt-3 text-sm text-black/55">Encontre as peças para o seu próximo rolê.</p><Link href="/loja" className="mt-8 inline-block bg-black px-7 py-4 text-[10px] font-black uppercase tracking-widest text-white">Explorar loja ↗</Link></div></div>;

  return <div className="container-ollits py-14 md:py-24">
    <p className="eyebrow text-[var(--accent)]">Compra fácil e segura</p><h1 className="display mt-3 text-7xl uppercase leading-[.72] md:text-9xl">Sua<br />sacola.</h1>
    {pix ? <section className="mx-auto mt-12 max-w-xl border border-black bg-white p-7 text-center md:p-10"><p className="eyebrow text-[var(--accent)]">Pix gerado</p><h2 className="display mt-3 text-5xl uppercase">Aguardando pagamento.</h2><p className="mt-4 text-sm text-black/60">Escaneie o QR Code no aplicativo do seu banco ou copie o código abaixo.</p>{pix.qrCodeBase64 && <Image className="mx-auto mt-7 h-64 w-64" src={`data:image/png;base64,${pix.qrCodeBase64}`} width={256} height={256} unoptimized alt="QR Code Pix para pagamento" />}<button className="mt-6 w-full border border-black px-4 py-4 text-[10px] font-black uppercase tracking-widest" onClick={() => navigator.clipboard.writeText(pix.qrCode)}>Copiar Pix copia e cola</button><p className="mt-4 break-all text-left text-xs text-black/50">{pix.qrCode}</p><Link href="/loja" className="mt-6 inline-block text-[10px] font-bold uppercase underline">Continuar na loja</Link></section> : <div className="mt-12 grid gap-8 md:grid-cols-[1fr_360px]"><div className="border-y border-black">{lines.map(({ product, quantity, variantSelections, variant }) => { const price = getProductPrice(product); const selections = variantSelections || (variant ? [variant] : []); const maxQuantity = product.stock && product.stock > 0 ? product.stock : 99; return <div key={`${product.id}-${selections.map((item) => item.id).sort().join('|') || 'default'}`} className="flex items-start justify-between gap-4 border-b border-black/15 py-6"><div><p className="max-w-md font-bold">{product.name}</p><p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-black/45">Qtd. {quantity} · {product.brand || product.category}</p>{selections.length > 0 && <div className="mt-1 space-y-1 text-xs font-semibold">{selections.map((item) => <p key={item.id}>{item.name}: {item.value}</p>)}</div>}</div><div className="text-right"><strong className="whitespace-nowrap text-sm">R$ {(price * quantity).toFixed(2).replace('.', ',')}</strong><div className="mt-2 flex items-center justify-end gap-1"><button type="button" onClick={() => remove(product.id, selections.map((item) => item.id))} className="h-8 w-8 border border-black text-base" aria-label={`Diminuir ${product.name}`}>−</button><span className="grid h-8 w-8 place-items-center text-xs font-black" aria-live="polite">{quantity}</span><button type="button" disabled={quantity >= maxQuantity} onClick={() => add(product, selections, 1)} className="h-8 w-8 border border-black text-base disabled:cursor-not-allowed disabled:opacity-35" aria-label={`Aumentar ${product.name}`}>+</button></div><button onClick={() => { for (let i = 0; i < quantity; i += 1) remove(product.id, selections.map((item) => item.id)); }} className="mt-2 block ml-auto text-[10px] font-bold uppercase underline">Remover</button></div></div>; })}</div><aside className="h-fit border border-black bg-white p-7"><p className="eyebrow">Finalizar compra</p><div className="mt-6 space-y-3 border-b border-black/15 pb-4 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{formatBRL(subtotalCents)}</span></div>{discount.cents > 0 && <div className="flex justify-between font-bold text-[var(--accent)]"><span>{discount.label}</span><span>-{formatBRL(discount.cents)}</span></div>}<div className="flex justify-between"><span>Frete{shipping ? ` · ${shipping.estimate}` : ''}</span><span>{shipping ? (shipping.free ? 'Grátis' : formatBRL(shipping.cents)) : 'Informe o CEP'}</span></div>{!shipping?.free && subtotalCents - discount.cents < FREE_SHIPPING_THRESHOLD_CENTS && <p className="text-[11px] text-black/55">Frete grátis em pedidos a partir de {formatBRL(FREE_SHIPPING_THRESHOLD_CENTS)}.</p>}</div><div className="mt-5 grid gap-3"><label className="grid gap-1 text-[10px] font-black uppercase tracking-widest">CEP de entrega<input inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={cep} onChange={(e) => setCep(e.target.value)} className="border border-black/30 px-4 py-3 text-sm normal-case tracking-normal" /></label><div className="flex gap-2"><input aria-label="Cupom de desconto" placeholder="Cupom (ex.: OLLITS10)" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} className="min-w-0 flex-1 border border-black/30 px-4 py-3 text-sm" /><button type="button" onClick={applyCoupon} className="border border-black px-4 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white">Aplicar</button></div>{appliedCoupon && <p className="text-xs font-bold text-[var(--accent)]">Cupom {appliedCoupon} aplicado.</p>}</div><div className="mt-5 flex items-end justify-between"><span className="text-sm font-bold">Total</span><strong className="display text-4xl">{formatBRL(finalTotalCents)}</strong></div><p className="mt-1 text-right text-[11px] text-black/55">ou em até 6x de {formatBRL(Math.ceil(finalTotalCents / 6))} no cartão</p><p className="mt-4 text-[10px] leading-relaxed text-black/50">Você pode pagar com cartão pelo Mercado Pago ou gerar um Pix nesta página. Seus dados são enviados com segurança.</p><button onClick={startCheckout} disabled={loading || pixLoading} className="mt-7 w-full bg-[var(--accent)] px-5 py-4 text-[10px] font-black uppercase tracking-widest text-white hover:bg-black disabled:opacity-50">{loading ? 'Abrindo pagamento...' : 'Pagar com cartão ↗'}</button><button onClick={() => setPixOpen(true)} disabled={loading || pixLoading} className="mt-3 w-full border border-black px-5 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white">Gerar Pix nesta página</button>{error && <p role="alert" className="mt-3 text-xs font-semibold text-[var(--accent)]">{error}</p>}<Link href="/loja" className="mt-5 block text-center text-[10px] font-bold uppercase underline">Continuar comprando</Link></aside></div>}
    {pixOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"><form onSubmit={startPix} className="w-full max-w-md border border-black bg-white p-7"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-[var(--accent)]">Pagamento Pix</p><h2 className="display mt-2 text-4xl uppercase">Seus dados.</h2></div><button type="button" onClick={() => setPixOpen(false)} className="text-xl" aria-label="Fechar">×</button></div><p className="mt-4 text-xs leading-relaxed text-black/60">Precisamos destes dados para gerar o QR Code com segurança.</p><div className="mt-6 grid gap-3"><input required aria-label="Nome" placeholder="Nome" value={payer.firstName} onChange={(e) => setPayer({ ...payer, firstName: e.target.value })} className="border border-black/30 px-4 py-3 text-sm" /><input required aria-label="Sobrenome" placeholder="Sobrenome" value={payer.lastName} onChange={(e) => setPayer({ ...payer, lastName: e.target.value })} className="border border-black/30 px-4 py-3 text-sm" /><input required type="email" aria-label="E-mail" placeholder="E-mail" value={payer.email} onChange={(e) => setPayer({ ...payer, email: e.target.value })} className="border border-black/30 px-4 py-3 text-sm" /><input required inputMode="numeric" minLength={11} maxLength={14} aria-label="CPF" placeholder="CPF" value={payer.cpf} onChange={(e) => setPayer({ ...payer, cpf: e.target.value })} className="border border-black/30 px-4 py-3 text-sm" /></div><button disabled={pixLoading} className="mt-6 w-full bg-[var(--accent)] px-5 py-4 text-[10px] font-black uppercase tracking-widest text-white disabled:opacity-50">{pixLoading ? 'Gerando Pix...' : 'Gerar QR Code Pix'}</button></form></div>}
  </div>;
}
