'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { formatBRL } from '@/lib/checkout-pricing';
import type { OrderDetails } from '@/lib/reviews';
import { OrderReviewPanel } from '@/components/order-review-panel';
import { whatsappUrl } from '@/lib/whatsapp';
import { trackMetaPurchase } from '@/lib/analytics';

// Horário de atendimento exibido ao cliente — ajuste aqui quando definir o definitivo.
const SUPPORT_HOURS = 'Segunda a sexta · 9h às 18h';

const STEPS = ['Aguardando pagamento', 'Pago', 'Preparando', 'Enviado', 'Entregue'];

function currentStep(order: OrderDetails) {
  if (order.fulfillmentStatus === 'delivered') return 4;
  if (order.fulfillmentStatus === 'shipped') return 3;
  if (order.status === 'paid') return 2;
  return 0;
}

export function OrderStatusContent({ orderId }: { orderId: string }) {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [error, setError] = useState('');
  const [linkSaved, setLinkSaved] = useState(false);

  useEffect(() => {
    if (!token) { setError('Link do pedido inválido. Use o link recebido após a compra.'); return; }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      try {
        const response = await fetch(`/api/pedido/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`, { cache: 'no-store' });
        const data = await response.json() as { order?: OrderDetails; error?: string };
        if (!response.ok || !data.order) throw new Error(data.error || 'Não foi possível carregar o pedido.');
        if (cancelled) return;
        setOrder(data.order);
        setError('');
        if (data.order.status !== 'paid') timer = setTimeout(load, 5000);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Não foi possível carregar o pedido.');
      }
    }
    load();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [orderId, token]);

  // Purchase do Meta Pixel: só com pagamento confirmado e uma vez por pedido
  // neste navegador (eventID também deduplica no lado da Meta).
  useEffect(() => {
    if (!order || order.status !== 'paid') return;
    const storageKey = `ollits-meta-purchase-${order.id}`;
    try {
      if (window.localStorage.getItem(storageKey)) return;
    } catch {}
    const sent = trackMetaPurchase(
      order.id,
      order.items.map((item) => ({
        id: item.productId,
        quantity: item.quantity,
        itemPrice: (item.unitPriceCents ?? 0) / 100,
        name: item.productName || item.productId,
      })),
      (order.totalCents ?? 0) / 100,
    );
    if (sent) {
      try { window.localStorage.setItem(storageKey, '1'); } catch {}
    }
  }, [order]);

  if (error && !order) return <div className="mx-auto w-full max-w-2xl border border-black bg-white p-5 sm:p-8"><h1 className="display text-5xl uppercase">Pedido</h1><p role="alert" className="mt-4 text-sm font-semibold text-[var(--accent)]">{error}</p><Link href="/loja" className="mt-6 inline-block text-[10px] font-bold uppercase underline">Voltar para a loja</Link></div>;
  if (!order) return <div className="mx-auto w-full max-w-2xl border border-black bg-white p-5 sm:p-8"><p className="text-sm text-black/55">Carregando seu pedido...</p></div>;

  const step = currentStep(order);
  const paid = order.status === 'paid';
  return <div className="mx-auto w-full max-w-2xl border border-black bg-white p-5 sm:p-8 md:p-12">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[var(--accent)]">Ollits Skate Shop</p>
    <h1 className="display mt-4 text-5xl uppercase leading-[.85] sm:text-6xl">{paid ? 'Pedido feito com sucesso!' : 'Aguardando pagamento.'}</h1>
    {paid && <p className="mt-4 max-w-lg text-sm leading-relaxed text-black/65">Obrigado pela compra! Pagamento aprovado e pedido direcionado para envio{order.customer ? <> para <strong className="text-black">{order.customer.street}, {order.customer.number} — {order.customer.district}, {order.customer.city}/{order.customer.state}</strong></> : ''}. Agora é com a gente: vamos preparar tudo com carinho e você acompanha cada etapa — inclusive o rastreamento — por esta página e pelo link enviado ao seu e-mail. Bom rolê! 🛹</p>}
    <p className="mt-4 break-all text-xs text-black/50">Pedido {order.id}</p>
    <ol className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-5">
      {STEPS.map((label, index) => <li key={label} className={`border px-3 py-3 text-[10px] font-black uppercase tracking-wide ${index <= step ? 'border-black bg-black text-white' : 'border-black/20 text-black/45'}`}>{label}</li>)}
    </ol>
    {!paid && <p className="mt-5 text-sm text-black/60">Assim que o Mercado Pago confirmar, esta página atualiza sozinha. Guarde este link para acompanhar a entrega.</p>}
    <section className="mt-8 border-t border-black/15 pt-6">
      <h2 className="text-sm font-black uppercase tracking-widest">Produtos</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {order.items.map((item) => <li key={`${item.productId}-${item.variantLabel || ''}`} className="flex flex-wrap justify-between gap-x-4 gap-y-1"><span>{item.quantity}x {item.productName || item.productId}{item.variantLabel ? ` — ${item.variantLabel}` : ''}</span>{item.unitPriceCents !== null && <span>{formatBRL(item.unitPriceCents * item.quantity)}</span>}</li>)}
      </ul>
      <dl className="mt-5 space-y-1 border-t border-black/10 pt-4 text-sm">
        {order.subtotalCents !== null && <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatBRL(order.subtotalCents)}</dd></div>}
        {!!order.discountCents && <div className="flex justify-between"><dt>Desconto</dt><dd>-{formatBRL(order.discountCents)}</dd></div>}
        {order.shippingCents !== null && <div className="flex justify-between"><dt>Frete</dt><dd>{order.shippingCents ? formatBRL(order.shippingCents) : 'Grátis'}</dd></div>}
        {order.totalCents !== null && <div className="flex justify-between text-base font-black"><dt>Total</dt><dd>{formatBRL(order.totalCents)}</dd></div>}
      </dl>
    </section>
    {order.customer && <section className="mt-8 border-t border-black/15 pt-6 text-sm">
      <h2 className="text-sm font-black uppercase tracking-widest">Entrega</h2>
      <p className="mt-3 font-bold">{order.customer.name}</p>
      <p className="text-black/65">{order.customer.street}, {order.customer.number}{order.customer.complement ? ` — ${order.customer.complement}` : ''}<br />{order.customer.district} — {order.customer.city}/{order.customer.state}<br />CEP {order.customer.cep}</p>
    </section>}
    {(order.trackingCode || order.trackingUrl) && <section className="mt-8 border border-black bg-black/[.03] p-5 text-sm">
      <h2 className="text-sm font-black uppercase tracking-widest">Rastreamento</h2>
      {order.trackingCarrier && <p className="mt-2">{order.trackingCarrier}</p>}
      {order.trackingCode && <p className="mt-1 font-bold">Código: {order.trackingCode}</p>}
      {order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-12 items-center bg-black px-5 py-3 text-[10px] font-black uppercase tracking-wider text-white">Rastrear entrega ↗</a>}
    </section>}
    <section className="mt-8 grid gap-3 sm:grid-cols-2">
      <button type="button" className="flex min-h-12 items-center justify-center border border-black bg-white px-5 py-4 text-center text-[10px] font-black uppercase tracking-widest" onClick={async () => { await navigator.clipboard.writeText(window.location.href); setLinkSaved(true); }}>{linkSaved ? 'Link guardado ✓' : 'Guardar para depois — copiar link'}</button>
      <a href={whatsappUrl(`Olá, Ollits! Preciso de ajuda com meu pedido ${order.id}.`)} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center bg-[var(--accent)] px-5 py-4 text-center text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-black">Falar com o vendedor no WhatsApp ↗</a>
    </section>
    <section className="mt-6 border border-black/15 bg-black/[.03] p-5 text-sm">
      <h2 className="text-sm font-black uppercase tracking-widest">Compra segura</h2>
      <ul className="mt-3 grid gap-2 text-black/65 sm:grid-cols-3">
        <li><strong className="text-black">Pagamento protegido</strong><br />Processado pelo Mercado Pago, sem guardar os dados do seu cartão.</li>
        <li><strong className="text-black">Seus dados protegidos</strong><br />Usamos seu endereço só para entregar seu pedido.</li>
        <li><strong className="text-black">Suporte humano</strong><br />Atendimento no WhatsApp · {SUPPORT_HOURS}.</li>
      </ul>
    </section>
    {paid && <OrderReviewPanel orderId={order.id} reviewToken={token} />}
    <Link href="/loja" className="mt-8 inline-flex min-h-12 items-center bg-black px-6 py-4 text-[10px] font-black uppercase tracking-wider text-white">Voltar para a loja →</Link>
  </div>;
}
