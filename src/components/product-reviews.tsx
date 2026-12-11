'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
};

const stars = [1, 2, 3, 4, 5];

export function ProductReviews({ productId, productName }: { productId: string; productName: string }) {
  const storageKey = `ollits-reviews:${productId}`;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored) setReviews(JSON.parse(stored) as Review[]);
    } catch {
      setReviews([]);
    }
  }, [storageKey]);

  const average = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  }, [reviews]);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !comment.trim() || rating < 1) return;
    const nextReviews = [{
      id: crypto.randomUUID(),
      name: name.trim(),
      rating,
      comment: comment.trim(),
      createdAt: new Date().toLocaleDateString('pt-BR'),
    }, ...reviews];
    setReviews(nextReviews);
    window.localStorage.setItem(storageKey, JSON.stringify(nextReviews));
    setName('');
    setComment('');
    setRating(0);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3500);
  }

  return <section className="mt-16 border-t border-black/15 pt-10" aria-labelledby="reviews-title">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="eyebrow text-[var(--accent)]">Opiniões de quem comprou</p><h2 id="reviews-title" className="display mt-2 text-5xl uppercase leading-[.82]">Avaliações</h2></div>
      <div className="text-left sm:text-right"><p className="text-2xl font-black">{reviews.length ? `${average.toFixed(1).replace('.', ',')} / 5` : 'Ainda sem notas'}</p><p className="text-xs text-black/55">{reviews.length ? `${reviews.length} avaliação${reviews.length === 1 ? '' : 'ões'}` : 'Seja o primeiro a avaliar'}</p></div>
    </div>

    <div className="mt-8 grid gap-8 md:grid-cols-[1fr_360px]">
      <div className="space-y-4">{reviews.length ? reviews.map((review) => <article key={review.id} className="border border-black/15 bg-white p-5"><div className="flex items-center justify-between gap-4"><strong className="text-sm">{review.name}</strong><span className="text-xs text-black/45">{review.createdAt}</span></div><p className="mt-2 text-sm tracking-widest text-[var(--accent)]" aria-label={`${review.rating} de 5 estrelas`}>{'★'.repeat(review.rating)}<span className="text-black/15">{'★'.repeat(5 - review.rating)}</span></p><p className="mt-3 text-sm leading-relaxed text-black/70">{review.comment}</p></article>) : <div className="border border-dashed border-black/25 p-6"><p className="text-sm font-bold">Este produto ainda não tem avaliações.</p><p className="mt-2 text-sm text-black/55">Depois de conhecer o produto, volte aqui e conte como foi.</p></div>}</div>

      <form onSubmit={submitReview} className="h-fit border border-black bg-white p-6"><p className="eyebrow">Avalie este produto</p><p className="mt-3 text-xs leading-relaxed text-black/55">Sua avaliação fica vinculada a este produto e ajuda outras pessoas a escolher.</p><div className="mt-5 flex gap-1" aria-label="Escolha uma nota de 1 a 5 estrelas">{stars.map((star) => <button key={star} type="button" onClick={() => setRating(star)} className={`text-2xl leading-none ${star <= rating ? 'text-[var(--accent)]' : 'text-black/20'}`} aria-label={`${star} estrela${star > 1 ? 's' : ''}`} aria-pressed={star === rating}>★</button>)}</div><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Seu nome" aria-label="Seu nome" className="mt-5 w-full border border-black/25 px-4 py-3 text-sm" /><textarea required value={comment} onChange={(event) => setComment(event.target.value)} placeholder={`O que você achou de ${productName}?`} aria-label="Sua avaliação" rows={4} className="mt-3 w-full resize-y border border-black/25 px-4 py-3 text-sm" /><button type="submit" disabled={!rating} className="mt-3 w-full bg-[var(--accent)] px-4 py-4 text-[10px] font-black uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40">Publicar avaliação</button>{saved && <p role="status" className="mt-3 text-xs font-bold text-[var(--acid)]">Avaliação publicada neste dispositivo.</p>}</form>
    </div>
  </section>;
}
