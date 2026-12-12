'use client';

import { useEffect, useMemo, useState } from 'react';

type Review = {
  id: string;
  productId: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
};

export function ProductReviews({ productId }: { productId: string; productName?: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then(async (response) => {
        const data = await response.json() as { reviews?: Review[]; error?: string };
        if (!response.ok) throw new Error(data.error || 'Não foi possível carregar as avaliações.');
        if (active) setReviews(data.reviews || []);
      })
      .catch((requestError: unknown) => { if (active) setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar as avaliações.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [productId]);

  const average = useMemo(() => reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0, [reviews]);

  return <section className="mt-16 border-t border-black/15 pt-10" aria-labelledby="reviews-title">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow text-[var(--accent)]">Opiniões de quem comprou</p><h2 id="reviews-title" className="display mt-2 text-5xl uppercase leading-[.82]">Avaliações</h2></div><div className="text-left sm:text-right"><p className="text-2xl font-black">{reviews.length ? `${average.toFixed(1).replace('.', ',')} / 5` : 'Ainda sem notas'}</p><p className="text-xs text-black/55">{reviews.length ? `${reviews.length} avaliação${reviews.length === 1 ? '' : 'ões'}` : 'Nenhuma compra verificada avaliou ainda'}</p></div></div>
    <div className="mt-8 space-y-4">{loading ? <div className="border border-dashed border-black/25 p-6"><p className="text-sm text-black/55">Carregando avaliações...</p></div> : error ? <div className="border border-dashed border-black/25 p-6"><p className="text-sm text-[var(--accent)]">{error}</p></div> : reviews.length ? reviews.map((review) => <article key={review.id} className="border border-black/15 bg-white p-5"><div className="flex items-center justify-between gap-4"><strong className="text-sm">{review.name}</strong><span className="text-xs text-black/45">{new Date(review.createdAt).toLocaleDateString('pt-BR')}</span></div><p className="mt-2 text-xs tracking-widest text-[var(--accent)]" aria-label={`${review.rating} de 5 estrelas`}>{'★'.repeat(review.rating)}<span className="text-black/15">{'★'.repeat(5 - review.rating)}</span></p><p className="mt-3 text-sm leading-relaxed text-black/70">{review.comment}</p><p className="mt-3 text-[10px] font-black uppercase tracking-widest text-[var(--acid)]">Compra verificada</p></article>) : <div className="border border-dashed border-black/25 p-6"><p className="text-sm font-bold">Este produto ainda não tem avaliações verificadas.</p><p className="mt-2 text-sm text-black/55">Após uma compra aprovada, o cliente recebe acesso para avaliar o produto.</p></div>}</div>
  </section>;
}
