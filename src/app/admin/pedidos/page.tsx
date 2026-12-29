'use client';

import { useEffect, useState } from 'react';
import { AdminLogin, AdminLogoutButton, useAdminSession } from '@/components/admin-login';
import { formatBRL } from '@/lib/checkout-pricing';
import { buildSupplierCopyText } from '@/lib/supplier-copy';
import type { OrderDetails } from '@/lib/reviews';

type Draft = { fulfillmentStatus: string; trackingCode: string; trackingCarrier: string; trackingUrl: string };

export default function AdminPedidosPage() {
  const { state, markAuthenticated } = useAdminSession();
  const [orders, setOrders] = useState<OrderDetails[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [error, setError] = useState('');
  const [savedId, setSavedId] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [copyFallback, setCopyFallback] = useState<{ id: string; text: string } | null>(null);

  async function copyForSupplier(order: OrderDetails) {
    const text = buildSupplierCopyText(order);
    setCopyFallback(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(order.id);
      window.setTimeout(() => setCopiedId((current) => (current === order.id ? '' : current)), 3000);
    } catch {
      // Clipboard bloqueado (permissão/navegador): mostra o texto para selecionar e copiar manualmente.
      setCopyFallback({ id: order.id, text });
    }
  }

  async function load() {
    const response = await fetch('/api/admin/orders', { cache: 'no-store' });
    const data = await response.json() as { orders?: OrderDetails[]; error?: string };
    if (!response.ok) throw new Error(data.error || 'Não foi possível carregar os pedidos.');
    const loaded = data.orders || [];
    setOrders(loaded);
    setDrafts(Object.fromEntries(loaded.map((order) => [order.id, {
      fulfillmentStatus: order.fulfillmentStatus,
      trackingCode: order.trackingCode || '',
      trackingCarrier: order.trackingCarrier || '',
      trackingUrl: order.trackingUrl || '',
    }])));
  }

  useEffect(() => {
    if (state === 'authenticated') load().catch((e: unknown) => setError(e instanceof Error ? e.message : 'Não foi possível carregar os pedidos.'));
  }, [state]);

  async function save(orderId: string) {
    setError(''); setSavedId('');
    try {
      const response = await fetch('/api/admin/orders', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, ...drafts[orderId] }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Não foi possível atualizar o pedido.');
      setSavedId(orderId);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível atualizar o pedido.'); }
  }

  if (state === 'loading') return <main className="container-ollits py-20"><p>Carregando...</p></main>;
  if (state !== 'authenticated') return <AdminLogin blocked={state === 'blocked'} onSuccess={markAuthenticated} />;

  return <main className="container-ollits py-14 md:py-24">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="eyebrow text-[var(--accent)]">Painel privado</p>
        <h1 className="display mt-3 text-5xl uppercase leading-[.85] sm:text-6xl">Pedidos.</h1>
      </div>
      <AdminLogoutButton />
    </div>
    {error && <p role="alert" className="mt-6 text-sm font-semibold text-[var(--accent)]">{error}</p>}
    <div className="mt-10 grid gap-5">
      {orders.map((order) => {
        const draft = drafts[order.id] || { fulfillmentStatus: 'preparing', trackingCode: '', trackingCarrier: '', trackingUrl: '' };
        const update = (patch: Partial<Draft>) => setDrafts({ ...drafts, [order.id]: { ...draft, ...patch } });
        return <article key={order.id} className="min-w-0 border border-black bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-black">{order.customer?.name || 'Cliente sem dados de entrega'}</p>
              <p className="mt-1 break-all text-xs text-black/50">{order.id} · {new Date(order.createdAt).toLocaleString('pt-BR')}</p>
            </div>
            <div className="text-left text-sm sm:text-right">
              <p className={`font-black uppercase ${order.status === 'paid' ? 'text-green-700' : 'text-[var(--accent)]'}`}>{order.status === 'paid' ? 'Pago' : order.status}</p>
              {order.totalCents !== null && <p className="mt-1 font-bold">{formatBRL(order.totalCents)} · {order.paymentMethod}</p>}
            </div>
          </div>
          <ul className="mt-4 space-y-1 text-sm">
            {order.items.map((item) => <li key={`${item.productId}-${item.variantLabel || ''}`}>{item.quantity}x {item.productName || item.productId}{item.variantLabel ? ` — ${item.variantLabel}` : ''}</li>)}
          </ul>
          {order.customer && <div className="mt-4 border-t border-black/10 pt-4 text-sm text-black/70">
            <p>{order.customer.street}, {order.customer.number}{order.customer.complement ? ` — ${order.customer.complement}` : ''} · {order.customer.district} · {order.customer.city}/{order.customer.state} · CEP {order.customer.cep}</p>
            <p className="mt-1">{order.customer.email} · WhatsApp {order.customer.whatsapp}</p>
            <a className="mt-2 inline-flex min-h-11 items-center text-[10px] font-bold uppercase underline" href={`https://wa.me/${order.customer.whatsapp.replace(/\D/g, '').replace(/^(\d{10,11})$/, '55$1')}`} target="_blank" rel="noreferrer">Chamar no WhatsApp ↗</a>
          </div>}
          <div className="mt-4">
            <button type="button" onClick={() => copyForSupplier(order)} className="min-h-12 w-full bg-[var(--accent)] px-5 py-3 text-[10px] font-black uppercase tracking-wider text-white transition hover:bg-black sm:w-auto">
              {copiedId === order.id ? 'Copiado! ✓' : 'Copiar dados para fornecedor'}
            </button>
            <span aria-live="polite" className="mt-2 block text-xs text-black/55 sm:ml-3 sm:inline">
              {copiedId === order.id ? 'Pronto: é só colar no WhatsApp do fornecedor.' : 'Nome, WhatsApp, endereço e produto — sem CPF nem dados de pagamento.'}
            </span>
            {copyFallback?.id === order.id && <label className="mt-3 grid gap-1 text-[10px] font-black uppercase tracking-widest">Copie manualmente
              <textarea readOnly value={copyFallback.text} rows={10} onFocus={(e) => e.target.select()} className="w-full border border-black/30 p-3 text-sm font-normal normal-case tracking-normal" />
            </label>}
          </div>
          <div className="mt-5 grid gap-3 border-t border-black/10 pt-5 sm:grid-cols-2 xl:grid-cols-4">
            <label className="grid gap-1 text-[10px] font-black uppercase tracking-widest">Envio
              <select value={draft.fulfillmentStatus} onChange={(e) => update({ fulfillmentStatus: e.target.value })} className="min-h-12 w-full min-w-0 border border-black/30 px-3 py-3 text-base normal-case tracking-normal sm:text-sm">
                <option value="preparing">Preparando</option>
                <option value="shipped">Enviado</option>
                <option value="delivered">Entregue</option>
              </select>
            </label>
            <label className="grid gap-1 text-[10px] font-black uppercase tracking-widest">Transportadora
              <input value={draft.trackingCarrier} onChange={(e) => update({ trackingCarrier: e.target.value })} placeholder="Correios, Jadlog..." className="min-h-12 w-full min-w-0 border border-black/30 px-3 py-3 text-base normal-case tracking-normal sm:text-sm" />
            </label>
            <label className="grid gap-1 text-[10px] font-black uppercase tracking-widest">Código de rastreio
              <input value={draft.trackingCode} onChange={(e) => update({ trackingCode: e.target.value })} className="min-h-12 w-full min-w-0 border border-black/30 px-3 py-3 text-base normal-case tracking-normal sm:text-sm" />
            </label>
            <label className="grid gap-1 text-[10px] font-black uppercase tracking-widest">Link de rastreio
              <input value={draft.trackingUrl} onChange={(e) => update({ trackingUrl: e.target.value })} placeholder="https://..." className="min-h-12 w-full min-w-0 border border-black/30 px-3 py-3 text-base normal-case tracking-normal sm:text-sm" />
            </label>
          </div>
          <button type="button" onClick={() => save(order.id)} className="mt-4 min-h-12 w-full bg-black px-5 py-3 text-[10px] font-black uppercase tracking-wider text-white sm:w-auto">Salvar envio</button>
          {savedId === order.id && <span className="mt-2 block text-xs font-bold text-green-700 sm:ml-3 sm:inline">Salvo — já aparece para o cliente.</span>}
        </article>;
      })}
      {!orders.length && !error && <p className="border border-black bg-white p-6 text-sm text-black/55">Nenhum pedido registrado ainda.</p>}
    </div>
  </main>;
}
