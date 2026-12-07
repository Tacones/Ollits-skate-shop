'use client';
/* eslint-disable @next/next/no-img-element -- logos externos precisam de fallback onError por marca. */

import { useState } from 'react';
import { BrandMark } from './brand-mark';

// Slugs conferidos no catálogo público Simple Icons; as demais marcas usam wordmark seguro.
const logoSlugOverrides: Record<string, string> = {
  Cisco: 'cisco',
  Element: 'element',
  'New Balance': 'newbalance',
};

export function BrandLogo({ brand }: { brand: string }) {
  const [failed, setFailed] = useState(false);
  const slug = logoSlugOverrides[brand];

  if (!slug || failed) return <BrandMark brand={brand} />;

  return <span className="brand-logo" title={`Logo ${brand}`}><img src={`https://cdn.simpleicons.org/${slug}/171614`} alt={`Logo ${brand}`} loading="lazy" onError={() => setFailed(true)} /><span className="sr-only">{brand}</span></span>;
}
