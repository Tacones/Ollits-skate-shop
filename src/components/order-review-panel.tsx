'use client';

import { FormEvent, useEffect, useState } from 'react';

type EligibleProduct = { id: string; name: string };

type ReviewResponse = { review?: { id: string }; error?: string };

export function OrderReviewPanel({ orderId, reviewToken }: { orderId: string; reviewToken: string }) {
  const [products, setProducts] = useState<EligibleProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(`/api/reviews/eligibility?orderId=${encodeURIComponent(orderId)}&reviewToken=${encodeURIComponent(reviewToken)}`)
      .then(async (response) => {
        const data = await response.json() as { products?: EligibleProduct[]; error?: string };
        if (!response.ok) throw new Error(data.error || 'Não foi possível validar o pedido.');
        setProducts(data.products || []);
      })
      .catch((error: unknown) => setMessage(error instanceof Error ? error.message : 'Não foi possível validar o pedido.'))
      .finally(() => setLoading(false));
  }, [orderId, reviewToken]);

  if (loading) return <p className="mt-8 text-sm text-black/55">Verificando os produtos deste pedido...</p>;
  if (message) return <p className="mt-8 text-sm font-semibold text-[var(--accent)]">{message}</p>;
  if (!products.length) return <p className="mt-8 text-sm text-black/55">As avaliações ficam disponíveis quando o pagamento for confirmado pelo Mercado Pago.</p>;

  return <section className="mt-10 border-t border-black/15 pt-8" aria-labelledby="verified-review-title">
    <p className="eyebrow text-[var(--accent)]">Compra confirmada</p>
    <h2 id="verified-review-title" className="display mt-3 text-4xl uppercase leading-[.85]">Conte como foi.</h2>
    <p className="mt-4 text-sm leading-relaxed text-black/60">Sua avaliação será identificada como compra verificada e ficará visível para outros clientes.</p>
    <div className="mt-6 space-y-5">{products.map((product) => <VerifiedProductForm key={product.id} product={product} orderId={orderId} reviewToken={reviewToken} />)}</div>
  </section>;
}

function VerifiedProductForm({ product, orderId, reviewToken }: { product: EligibleProduct; orderId: string; reviewToken: string }) {
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('sending'); setError('');
    try {
      const response = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, reviewToken, productId: product.id, name, rating, comment }) });
      const data = await response.json() as ReviewResponse;
      if (!response.ok || !data.review) throw new Error(data.error || 'Não foi possível publicar a avaliação.');
      setState('done');
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível publicar a avaliação.');
      setState('error');
    }
  }

  if (state === 'done') return <div className="border border-[var(--acid)] bg-white p-5"><p className="text-sm font-bold">Avaliação publicada.</p><p className="mt-1 text-xs text-black/55">Obrigado por compartilhar sua experiência com a Ollits.</p></div>;
  return <form onSubmit={submit} className="border border-black bg-white p-5"><h3 className="font-bold">{product.name}</h3><div className="mt-4 flex gap-1" aria-label="Escolha uma nota de 1 a 5 estrelas">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" onClick={() => setRating(star)} className={`text-2xl leading-none ${star <= rating ? 'text-[var(--accent)]' : 'text-black/20'}`} aria-label={`${star} estrela${star > 1 ? 's' : ''}`}>★</button>)}</div><div className="mt-4 grid gap-3 sm:grid-cols-2"><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Seu nome" aria-label="Seu nome" className="border border-black/25 px-4 py-3 text-sm" /><textarea required value={comment} onChange={(event) => setComment(event.target.value)} placeholder="O que você achou?" aria-label="Sua avaliação" rows={3} className="resize-y border border-black/25 px-4 py-3 text-sm sm:col-span-2" /></div><button disabled={rating < 1 || state === 'sending'} className="mt-3 bg-[var(--accent)] px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white disabled:opacity-40">{state === 'sending' ? 'Publicando...' : 'Publicar avaliação verificada'}</button>{error && <p role="alert" className="mt-3 text-xs font-semibold text-[var(--accent)]">{error}</p>}</form>;
}
