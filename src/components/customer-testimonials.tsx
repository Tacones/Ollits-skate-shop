'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ResilientImage } from '@/components/resilient-image';

type Testimonial = {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
  imageUrl?: string;
};

export function CustomerTestimonials() {
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/reviews/featured')
      .then(async (response) => {
        if (!response.ok) return { reviews: [] };
        return await response.json() as { reviews?: Testimonial[] };
      })
      .then((data) => { if (active) setReviews(data.reviews || []); })
      .catch(() => { if (active) setReviews([]); })
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  if (!loaded) return null;
  if (reviews.length === 0) return <section className="border-y border-black/10 bg-white py-12 md:py-16" aria-labelledby="reviews-cta-title"><div className="container-ollits flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow text-[var(--accent)]">Avaliações de clientes</p><h2 id="reviews-cta-title" className="display mt-3 text-5xl uppercase leading-[.8] md:text-6xl">Comprou?<br />Conta pra gente.</h2></div><div className="max-w-sm"><p className="text-sm leading-relaxed text-black/60">Estamos reunindo as primeiras avaliações reais de quem comprou na Ollits — sem depoimento inventado. Comprou e chegou? Sua avaliação ajuda outro pai e outra mãe a escolher sem medo.</p><Link href="/loja" className="mt-4 inline-block text-[10px] font-black uppercase underline underline-offset-4">Ver produtos e avaliar ↗</Link></div></div></section>;

  return <section className="customer-testimonials border-y border-black/10 bg-white py-12 md:py-20" aria-labelledby="testimonials-title">
    <div className="container-ollits">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow text-[var(--accent)]">Quem já comprou</p><h2 id="testimonials-title" className="display mt-3 text-5xl uppercase leading-[.8] md:text-7xl">Experiências<br />reais.</h2></div><p className="max-w-sm text-sm leading-relaxed text-black/60">Depoimentos publicados por clientes que tiveram o pagamento aprovado e compraram na Ollits.</p></div>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{reviews.map((review) => <article key={review.id} className="testimonial-card flex flex-col justify-between border border-black/15 bg-[#f5f3ee] p-5 sm:p-6"><div><div className="flex items-start gap-3">{review.imageUrl ? <ResilientImage src={review.imageUrl} alt={`Foto de ${review.name}`} width={48} height={48} className="h-12 w-12 rounded-full object-cover" /> : <div className="testimonial-avatar" aria-hidden="true">{review.name.trim().charAt(0).toUpperCase()}</div>}<div className="min-w-0"><strong className="block truncate text-sm">{review.name}</strong><p className="mt-1 text-xs tracking-widest text-[var(--accent)]" aria-label={`${review.rating} de 5 estrelas`}>{'★'.repeat(review.rating)}<span className="text-black/15">{'★'.repeat(5 - review.rating)}</span></p></div></div><blockquote className="mt-6 text-base font-medium leading-relaxed text-black/75">“{review.comment}”</blockquote></div><div className="mt-7 flex items-end justify-between gap-3 border-t border-black/10 pt-4"><div><p className="text-[10px] font-black uppercase tracking-widest text-[var(--acid)]">Compra verificada</p><p className="mt-1 line-clamp-1 text-[10px] text-black/50">{review.productName}</p></div><Link href={`/produto/${review.productId}`} className="shrink-0 text-[10px] font-black uppercase underline underline-offset-4">Ver produto ↗</Link></div></article>)}</div>
    </div>
  </section>;
}
