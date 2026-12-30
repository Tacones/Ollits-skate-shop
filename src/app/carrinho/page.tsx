'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/components/cart-provider';
import { CartIcon } from '@/components/cart-icon';
import { defaultVariants, formatBRL as formatReais, productPrice } from '@/lib/money';
import type { Product } from '@/data/catalog-schema';
import { cartDiscountCents, couponDiscountCents, formatBRL, isSafeKitEligible, quoteShipping, FREE_SHIPPING_THRESHOLD_CENTS } from '@/lib/checkout-pricing';
import { validateCustomerDetails, type CustomerDetails } from '@/lib/customer-details';
import { whatsappUrl } from '@/lib/whatsapp';

type PixResult = { orderId: string; qrCode: string; qrCodeBase64?: string; amount: string; status?: string; statusDetail?: string; orderUrl?: string; localOrderId?: string; orderToken?: string };

function LockIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" stroke="none" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
}
function TruckIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 6h12v11H2zM14 10h4l3 3v4h-7z" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>;
}

export default function CarrinhoPage() {
  const { lines, total, add, remove, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [pixLoading, setPixLoading] = useState(false);
  const [error, setError] = useState('');
  const [pixOpen, setPixOpen] = useState(false);
  const [pix, setPix] = useState<PixResult | null>(null);
  const [cpf, setCpf] = useState('');
  const [customer, setCustomer] = useState<CustomerDetails>({ name: '', email: '', whatsapp: '', cep: '', street: '', number: '', complement: '', district: '', city: '', state: '' });
  const [pixPaid, setPixPaid] = useState(false);
  const [pixStatus, setPixStatus] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [cepStatus, setCepStatus] = useState<'idle' | 'loading' | 'found' | 'not-found' | 'error'>('idle');
  const lastCepLookup = useRef('');
  const pixSectionRef = useRef<HTMLElement | null>(null);
  const cartIds = lines.map(({ product }) => product.id).join(',');
  useEffect(() => {
    if (!cartIds) { setSuggestions([]); return; }
    let cancelled = false;
    fetch(`/api/suggestions?ids=${encodeURIComponent(cartIds)}`)
      .then((response) => response.ok ? response.json() : { products: [] })
      .then((data: { products?: Product[] }) => { if (!cancelled) setSuggestions(data.products ?? []); })
      .catch(() => { if (!cancelled) setSuggestions([]); });
    return () => { cancelled = true; };
  }, [cartIds]);
  useEffect(() => {
    const digits = customer.cep.replace(/\D/g, '');
    if (digits.length !== 8) { setCepStatus('idle'); return; }
    if (lastCepLookup.current === digits) return;
    const timer = setTimeout(async () => {
      lastCepLookup.current = digits;
      setCepStatus('loading');
      try {
        const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
        if (!response.ok) throw new Error('cep');
        const data = await response.json() as { erro?: boolean; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
        if (data.erro) { setCepStatus('not-found'); return; }
        setCustomer((current) => current.cep.replace(/\D/g, '') === digits ? {
          ...current,
          street: data.logradouro || current.street,
          district: data.bairro || current.district,
          city: data.localidade || current.city,
          state: data.uf || current.state,
        } : current);
        setCepStatus('found');
      } catch { setCepStatus('error'); }
    }, 350);
    return () => clearTimeout(timer);
  }, [customer.cep]);
  // Restaura o Pix gerado se o cliente atualizar/voltar para a página.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('ollits-pix-order');
      if (saved && !pix) setPix(JSON.parse(saved) as PixResult);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Ao gerar/restaurar o Pix, enquadra o QR Code no topo da tela (sem pular).
  useEffect(() => {
    if (!pix) return;
    const frame = requestAnimationFrame(() => {
      pixSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      pixSectionRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pix?.orderId]);
  useEffect(() => {
    if (!pix?.localOrderId || !pix.orderToken || pixPaid) return;
    let cancelled = false;
    async function check() {
      try {
        const response = await fetch(`/api/pedido/${encodeURIComponent(pix?.localOrderId || '')}?token=${encodeURIComponent(pix?.orderToken || '')}`, { cache: 'no-store' });
        const data = await response.json() as { order?: { status?: string } };
        if (cancelled || !data.order?.status) return;
        setPixStatus(data.order.status);
        if (data.order.status === 'paid') {
          setPixPaid(true);
          clear();
          try { sessionStorage.removeItem('ollits-pix-order'); } catch {}
          // Confirmação imediata: vai direto para a página de agradecimento.
          if (pix?.orderUrl) window.location.assign(pix.orderUrl);
        }
      } catch {}
    }
    check();
    const timer = setInterval(check, 4000);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { cancelled = true; clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [pix, pixPaid, clear]);
  const subtotalCents = Math.round(total * 100);
  const discount = cartDiscountCents(appliedCoupon, subtotalCents, isSafeKitEligible(lines.map(({ product }) => product)));
  const shipping = quoteShipping(customer.cep, subtotalCents - discount.cents);
  const finalTotalCents = subtotalCents - discount.cents + (shipping?.cents ?? 0);
const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const freeShippingBase = subtotalCents - discount.cents;
  const freeShippingPct = Math.min(100, (freeShippingBase / FREE_SHIPPING_THRESHOLD_CENTS) * 100);
  function applyCoupon() {
    const result = couponDiscountCents(couponInput, subtotalCents);
    if (!result.code) { setError('Cupom inválido. Confira o código e tente novamente.'); setAppliedCoupon(''); return; }
    setError(''); setAppliedCoupon(result.code);
  }
  function validCustomer() {
    const result = validateCustomerDetails(customer);
    if (!result.ok) { setError(result.error); return null; }
    setError('');
    return result.customer;
  }

  async function startCheckout() {
    const valid = validCustomer(); if (!valid) return;
    setLoading(true); setError('');
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines.map(({ product, quantity, variantSelections, variant }) => ({ productId: product.id, quantity, variantIds: (variantSelections || (variant ? [variant] : [])).map((item) => item.id) })), coupon: appliedCoupon || undefined, customer: valid }) });
      const d = await r.json() as { checkoutUrl?: string; error?: string };
      if (!r.ok || !d.checkoutUrl) throw new Error(d.error || 'Não foi possível iniciar o pagamento.');
      window.location.assign(d.checkoutUrl);
    } catch (e) { setError(e instanceof Error ? e.message : 'Erro ao iniciar checkout.'); setLoading(false); }
  }

  async function startPix(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const valid = validCustomer(); if (!valid) { setPixOpen(false); return; } setPixLoading(true); setError('');
    try {
      const r = await fetch('/api/pix', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines.map(({ product, quantity, variantSelections, variant }) => ({ productId: product.id, quantity, variantIds: (variantSelections || (variant ? [variant] : [])).map((item) => item.id) })), payer: { cpf }, customer: valid, coupon: appliedCoupon || undefined }) });
      const d = await r.json() as PixResult & { error?: string };
      if (!r.ok || !d.qrCode) throw new Error(d.error || 'Não foi possível gerar o Pix.');
      setPix(d); setPixPaid(false); setPixStatus('pending'); setPixOpen(false);
      try { sessionStorage.setItem('ollits-pix-order', JSON.stringify(d)); } catch {}
    } catch (e) { setError(e instanceof Error ? e.message : 'Erro ao gerar Pix.'); }
    finally { setPixLoading(false); }
  }

  if (lines.length === 0 && !pix) return <div className="container-ollits pb-32 pt-10 md:pb-24 md:pt-16"><div className="flex items-center gap-3 sm:gap-4"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-black text-white shadow-lg sm:h-16 sm:w-16"><CartIcon className="h-7 w-7" /></span><h1 className="text-4xl font-black tracking-tight sm:text-5xl">Sua sacola</h1></div><p className="mt-4 inline-flex items-center gap-2 rounded-full border border-green-700/25 bg-green-50 px-4 py-2 text-sm font-black text-green-800"><LockIcon /> Compra fácil e segura</p><div className="mt-14 border-y border-black py-20 text-center"><p className="display text-5xl uppercase">Nada por aqui.</p><p className="mt-3 text-sm text-black/55">Encontre as peças para o seu próximo rolê.</p><Link href="/loja" className="btn-dark mt-8 px-7">Explorar loja ↗</Link></div></div>;

  return <div className="container-ollits pb-32 pt-10 md:pb-24 md:pt-16">
    <div className="flex items-center gap-3 sm:gap-4"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-black text-white shadow-lg sm:h-16 sm:w-16"><CartIcon className="h-7 w-7" /></span><h1 className="text-4xl font-black tracking-tight sm:text-5xl">Sua sacola</h1></div><p className="mt-4 inline-flex items-center gap-2 rounded-full border border-green-700/25 bg-green-50 px-4 py-2 text-sm font-black text-green-800"><LockIcon /> Compra fácil e segura</p><p className="mt-4 max-w-2xl text-base leading-relaxed text-black/65">Você tem <strong className="text-black">{itemCount} {itemCount === 1 ? 'item' : 'itens'}</strong> aqui. Confira foto, cor e quantidade com calma — o pagamento você escolhe só no próximo passo.</p><ol className="mt-6 grid grid-cols-3 gap-2 sm:gap-3" aria-label="Como funciona a compra">{[['✓', 'Confira os itens'], ['2', 'Escolha como pagar'], ['3', 'Receba em casa']].map(([mark, label], index) => <li key={label} className="rounded-2xl border border-black/10 bg-white p-3 sm:p-4"><span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-black text-white ${index === 0 ? 'bg-green-700' : 'bg-[var(--accent)]'}`}>{mark}</span><span className="mt-2 block text-[13px] font-black leading-tight sm:text-sm">{label}</span></li>)}</ol><section className="mt-4 rounded-3xl border border-black/10 bg-white p-5 sm:p-6" aria-label="Frete grátis"><div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-green-50 text-green-800"><TruckIcon /></span><div>{freeShippingBase >= FREE_SHIPPING_THRESHOLD_CENTS ? <><h2 className="text-xl font-black sm:text-2xl">Você ganhou frete grátis!</h2><p className="mt-1 text-sm text-black/60">Sua sacola passou de {formatBRL(FREE_SHIPPING_THRESHOLD_CENTS)} — o frete sai por nossa conta.</p></> : <><h2 className="text-xl font-black sm:text-2xl">Faltam {formatBRL(FREE_SHIPPING_THRESHOLD_CENTS - freeShippingBase)} para frete grátis</h2><p className="mt-1 text-sm text-black/60">Frete grátis para todo o Brasil nas compras acima de {formatBRL(FREE_SHIPPING_THRESHOLD_CENTS)}.</p></>}</div></div><div className="mt-4 h-2.5 overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuemin={0} aria-valuemax={FREE_SHIPPING_THRESHOLD_CENTS} aria-valuenow={Math.min(freeShippingBase, FREE_SHIPPING_THRESHOLD_CENTS)} aria-label="Progresso para frete grátis"><div className="h-full rounded-full bg-green-600 transition-all" style={{ width: `${freeShippingPct}%` }} /></div><div className="mt-2 flex justify-between text-xs font-bold text-black/55"><span>{formatBRL(Math.min(freeShippingBase, FREE_SHIPPING_THRESHOLD_CENTS))}</span><span>Frete grátis a partir de {formatBRL(FREE_SHIPPING_THRESHOLD_CENTS)}</span></div></section>
    {pix ? <section ref={pixSectionRef} tabIndex={-1} aria-label="Pagamento Pix" className="mx-auto mt-6 scroll-mt-24 outline-none sm:mt-10 w-full max-w-xl border border-black bg-white p-5 text-center sm:p-7 md:mt-12 md:p-10"><p className="eyebrow text-[var(--accent)]">Pix gerado</p><h2 className="display mt-3 text-5xl uppercase">{pixPaid ? 'Pedido feito com sucesso!' : ['expired', 'cancelled', 'canceled', 'rejected'].includes(pixStatus) ? 'Pix expirado.' : 'Aguardando pagamento.'}</h2>{pixPaid && <p className="mt-4 text-sm font-bold text-green-700">Recebemos seu pagamento e já estamos preparando seu produto para envio. Abrindo a confirmação do pedido...</p>}
{['expired', 'cancelled', 'canceled', 'rejected'].includes(pixStatus) && !pixPaid && <><p className="mt-4 text-sm font-bold text-[var(--accent)]">Este Pix não está mais válido. Gere um novo para concluir a compra — seus dados de entrega continuam salvos no pedido.</p><button type="button" className="mt-4 w-full bg-[var(--accent)] px-4 py-4 text-[10px] font-black uppercase tracking-widest text-white" onClick={() => { setPix(null); setPixStatus(''); try { sessionStorage.removeItem('ollits-pix-order'); } catch {} }}>Gerar novo Pix</button></>}<p className="mt-4 text-sm text-black/60">Escaneie o QR Code no aplicativo do seu banco ou copie o código abaixo.</p>{pix.qrCodeBase64 && <Image className="mx-auto mt-7 h-auto w-full max-w-64" src={`data:image/png;base64,${pix.qrCodeBase64}`} width={256} height={256} unoptimized alt="QR Code Pix para pagamento" />}<button className="mt-6 w-full border border-black px-4 py-4 text-[10px] font-black uppercase tracking-widest" onClick={() => navigator.clipboard.writeText(pix.qrCode)}>Copiar Pix copia e cola</button><p className="mt-4 break-all text-left text-xs text-black/50">{pix.qrCode}</p>{pix.orderUrl && <div className="mt-6 border-2 border-[var(--accent)] bg-[var(--accent)]/5 p-4 text-left"><p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">Guarde este link</p><p className="mt-1 text-sm font-bold">Acompanhe seu pedido e o rastreamento da entrega por aqui:</p><Link href={pix.orderUrl} className="mt-3 flex min-h-12 items-center justify-center bg-[var(--accent)] px-5 py-4 text-center text-[11px] font-black uppercase tracking-widest text-white transition hover:bg-black">Acompanhar meu pedido ↗</Link><div className="mt-2 grid grid-cols-2 gap-2"><button type="button" className="min-h-11 border border-black bg-white px-3 py-3 text-[10px] font-black uppercase tracking-widest" onClick={async () => { await navigator.clipboard.writeText(new URL(pix.orderUrl || '', window.location.origin).href); setLinkCopied(true); }}>{linkCopied ? 'Link copiado ✓' : 'Copiar link'}</button><button type="button" className="min-h-11 border border-black bg-black px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white" onClick={async () => { const url = new URL(pix.orderUrl || '', window.location.origin).href; if (navigator.share) { try { await navigator.share({ title: 'Meu pedido na Ollits', text: 'Acompanhe meu pedido na Ollits Skate Shop:', url }); } catch {} } else { await navigator.clipboard.writeText(url); setLinkCopied(true); } }}>Compartilhar</button></div></div>}<Link href="/loja" className="mt-6 inline-block text-[10px] font-bold uppercase underline">Continuar na loja</Link></section> : <div className="mt-8 grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]"><div className="min-w-0 space-y-4">{lines.map(({ product, quantity, variantSelections, variant }) => { const price = productPrice(product); const selections = variantSelections || (variant ? [variant] : []); const maxQuantity = product.stock && product.stock > 0 ? product.stock : 99; return <article key={`${product.id}-${selections.map((item) => item.id).sort().join('|') || 'default'}`} className="flex gap-4 rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:gap-5 sm:p-5">
          <Link href={`/produto/${product.id}`} className="relative block w-28 shrink-0 self-stretch overflow-hidden rounded-2xl bg-[#f3f1ea] sm:w-40" aria-label={`Ver ${product.name}`}>
            {product.images[0] ? <Image src={product.images[0].src} alt={product.images[0].alt || product.name} fill sizes="(max-width: 640px) 112px, 160px" className="object-contain p-2" /> : <span className="grid h-full min-h-36 place-items-center text-black/30"><CartIcon className="h-10 w-10" /></span>}
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-[.14em] text-black/45">{product.brand || product.category}</p>
            <h2 className="mt-1 text-base font-black leading-snug sm:text-lg"><Link href={`/produto/${product.id}`} className="hover:underline">{product.name}</Link></h2>
            {selections.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{selections.map((item) => <span key={item.id} className="rounded-full bg-[#f3f1ea] px-3 py-1.5 text-xs font-bold">{item.name} <strong>{item.value}</strong></span>)}</div>}
            <p className="mt-4 text-[11px] font-black uppercase tracking-[.14em] text-black/45">Quantidade</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3">
              <div className="inline-flex items-center rounded-full border border-black/20">
                <button type="button" onClick={() => remove(product.id, selections.map((item) => item.id))} className="grid h-11 w-11 place-items-center text-lg font-black" aria-label={`Diminuir ${product.name}`}>−</button>
                <span className="grid h-11 w-8 place-items-center text-sm font-black" aria-live="polite">{quantity}</span>
                <button type="button" disabled={quantity >= maxQuantity} onClick={() => add(product, selections, 1)} className="grid h-11 w-11 place-items-center text-lg font-black disabled:cursor-not-allowed disabled:opacity-35" aria-label={`Aumentar ${product.name}`}>+</button>
              </div>
              <button type="button" onClick={() => { for (let i = 0; i < quantity; i += 1) remove(product.id, selections.map((item) => item.id)); }} className="text-xs font-black uppercase tracking-wide text-[var(--accent)] underline underline-offset-4">Remover</button>
            </div>
            <div className="mt-4 border-t border-black/10 pt-3">
              <strong className="text-lg font-black">{formatReais(price * quantity)}</strong> <span className="text-xs font-bold text-black/55">no Pix</span>
              <p className="text-xs text-black/55">ou até 6x de {formatReais((price * quantity) / 6)} no cartão</p>
            </div>
          </div>
        </article>; })}
        {suggestions.length > 0 && <section className="mt-8 rounded-3xl border border-black/10 bg-white p-5" aria-label="Para acompanhar seu pedido">
            <p className="text-base font-black">Para acompanhar</p>
            <p className="mt-1 text-[13px] text-black/55">Se fizer sentido para o seu filho, estes itens combinam com a sacola. Sem pressa — só se precisar.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {suggestions.map((product) => (
                <article key={product.id} className="rounded-2xl border border-black/10 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-black/45">{product.category}</p>
                  <h3 className="product-name mt-1 min-h-10">{product.name}</h3>
                  <p className="mt-2 text-sm font-black">{formatReais(productPrice(product))} <span className="text-[11px] font-bold text-black/50">no Pix</span></p>
                  <button type="button" onClick={() => add(product, defaultVariants(product))} className="btn-outline mt-3 w-full !px-3 !py-2 text-[13px]">Adicionar</button>
                </article>
              ))}
            </div>
          </section>}
        </div><aside className="h-fit min-w-0 rounded-3xl border border-black/10 bg-white p-5 sm:p-7"><p className="eyebrow">Finalizar compra</p><div className="mt-6 space-y-3 border-b border-black/15 pb-4 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{formatBRL(subtotalCents)}</span></div>{discount.cents > 0 && <div className="flex justify-between font-bold text-[var(--accent)]"><span>{discount.label}</span><span>-{formatBRL(discount.cents)}</span></div>}<div className="flex justify-between"><span>Frete{shipping ? ` · ${shipping.estimate}` : ''}</span><span>{shipping ? (shipping.free ? 'Grátis' : formatBRL(shipping.cents)) : subtotalCents - discount.cents >= FREE_SHIPPING_THRESHOLD_CENTS ? 'Grátis' : 'Informe o CEP'}</span></div></div><div className="mt-5 grid gap-3"><p className="text-[10px] font-black uppercase tracking-widest">Dados de entrega</p>{([
              ['name', 'Nome completo', 'name', 'text'], ['email', 'E-mail', 'email', 'email'],
              ['whatsapp', 'WhatsApp com DDD', 'tel', 'tel'], ['cep', 'CEP de entrega', 'postal-code', 'text'],
              ['street', 'Rua / avenida', 'street-address', 'text'], ['number', 'Número', 'address-line2', 'text'],
              ['complement', 'Complemento (opcional)', 'address-line3', 'text'], ['district', 'Bairro', 'address-level3', 'text'],
              ['city', 'Cidade', 'address-level2', 'text'], ['state', 'UF (ex.: SP)', 'address-level1', 'text'],
            ] as Array<[keyof CustomerDetails, string, string, string]>).map(([field, label, autoComplete, type]) => <label key={field} className="grid gap-1 text-[10px] font-black uppercase tracking-widest">{label}<input type={type} autoComplete={autoComplete} inputMode={field === 'cep' || field === 'whatsapp' ? 'numeric' : undefined} maxLength={field === 'state' ? 2 : undefined} placeholder={field === 'cep' ? '00000-000' : undefined} value={customer[field] || ''} onChange={(e) => setCustomer({ ...customer, [field]: field === 'state' ? e.target.value.toUpperCase() : field === 'cep' ? e.target.value.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d{1,3})$/, '$1-$2') : e.target.value })} className="min-h-12 w-full min-w-0 rounded-full border border-black/25 px-4 py-3 text-base normal-case tracking-normal outline-none focus:border-[var(--accent)] sm:text-sm" />{field === 'cep' && cepStatus !== 'idle' && <span aria-live="polite" className={`text-[11px] font-bold normal-case tracking-normal ${cepStatus === 'found' ? 'text-green-700' : 'text-black/55'}`}>{cepStatus === 'loading' ? 'Buscando endereço pelo CEP...' : cepStatus === 'found' ? 'Endereço preenchido — confira e complete o número.' : cepStatus === 'not-found' ? 'CEP não encontrado. Preencha o endereço manualmente.' : 'Não foi possível consultar o CEP. Preencha manualmente.'}</span>}</label>)}<div className="flex gap-2"><input aria-label="Cupom de desconto" placeholder="Cupom (ex.: OLLITS10)" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} className="min-w-0 flex-1 rounded-full border border-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" /><button type="button" onClick={applyCoupon} className="rounded-full bg-black px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--accent)]">Aplicar</button></div>{appliedCoupon && <p className="text-xs font-bold text-[var(--accent)]">Cupom {appliedCoupon} aplicado.</p>}</div><div className="mt-5 flex items-end justify-between"><span className="text-sm font-bold">Total</span><strong className="display text-4xl">{formatBRL(finalTotalCents)}</strong></div><p className="mt-1 text-right text-[11px] text-black/55">ou em até 6x de {formatBRL(Math.ceil(finalTotalCents / 6))} no cartão</p><p className="mt-4 text-[10px] leading-relaxed text-black/50">Você pode pagar com cartão pelo Mercado Pago ou gerar um Pix nesta página. Seus dados são enviados com segurança.</p><div className="mt-7 grid gap-3" role="group" aria-label="Forma de pagamento"><button type="button" aria-pressed={paymentMethod === 'card'} onClick={() => { setPaymentMethod('card'); startCheckout(); }} disabled={loading || pixLoading} className={`min-h-12 w-full rounded-full px-5 py-3 text-sm font-black text-white transition disabled:opacity-50 ${paymentMethod === 'card' ? 'bg-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2' : 'bg-black hover:bg-[var(--accent)]'}`}>{loading ? 'Abrindo pagamento...' : 'Pagar com cartão ↗'}</button><button type="button" aria-pressed={paymentMethod === 'pix'} onClick={() => { setPaymentMethod('pix'); if (validCustomer()) setPixOpen(true); }} disabled={loading || pixLoading} className={`min-h-12 w-full rounded-full px-5 py-3 text-sm font-black text-white transition disabled:opacity-50 ${paymentMethod === 'pix' ? 'bg-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2' : 'bg-black hover:bg-[var(--accent)]'}`}>Gerar Pix nesta página</button></div>{error && <p role="alert" className="mt-3 text-xs font-semibold text-[var(--accent)]">{error}</p>}<ul className="mt-6 grid grid-cols-2 gap-2 text-[11px] font-bold text-black/70" aria-label="Confiança e suporte"><li className="border border-black/15 px-3 py-2">✓ Compra segura (SSL)</li><li className="border border-black/15 px-3 py-2">✓ Pix ou até 6x no cartão</li><li><Link href="/envio" className="block border border-black/15 px-3 py-2 underline-offset-2 hover:underline">Entrega e prazos ↗</Link></li><li><Link href="/trocas-e-devolucoes" className="block border border-black/15 px-3 py-2 underline-offset-2 hover:underline">Trocas e devoluções ↗</Link></li><li className="col-span-2"><a href={whatsappUrl('Olá, Ollits! Preciso de ajuda para finalizar minha compra.')} target="_blank" rel="noreferrer" className="block border border-black/15 px-3 py-2 underline-offset-2 hover:underline">Dúvida? Suporte humano no WhatsApp · seg a sex, 9h às 18h ↗</a></li></ul><Link href="/loja" className="mt-5 block text-center text-[10px] font-bold uppercase underline">Continuar comprando</Link></aside></div>}
    {pixOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center sm:p-4"><form onSubmit={startPix} className="max-h-[92dvh] w-full max-w-md overflow-y-auto border border-black bg-white p-5 sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-[var(--accent)]">Pagamento Pix</p><h2 className="display mt-2 text-4xl uppercase">Seus dados.</h2></div><button type="button" onClick={() => setPixOpen(false)} className="text-xl" aria-label="Fechar">×</button></div><p className="mt-4 text-xs leading-relaxed text-black/60">Usaremos os dados de entrega preenchidos na sacola. Para gerar o QR Code, confirme seu CPF.</p><div className="mt-6 grid gap-3"><input required inputMode="numeric" minLength={11} maxLength={14} aria-label="CPF" placeholder="CPF" value={cpf} onChange={(e) => setCpf(e.target.value)} className="min-h-12 w-full border border-black/30 px-4 py-3 text-base sm:text-sm" /></div><button disabled={pixLoading} className="mt-6 w-full bg-[var(--accent)] px-5 py-4 text-[10px] font-black uppercase tracking-widest text-white disabled:opacity-50">{pixLoading ? 'Gerando Pix...' : 'Gerar QR Code Pix'}</button></form></div>}
  </div>;
}
