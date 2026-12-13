import type { MetadataRoute } from 'next';

const siteUrl = 'https://ollits-skate-shop-zeta.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/loja', '/trucks', '/vestuario', '/tenis', '/monte-seu-skate', '/culture', '/noticias', '/quem-somos', '/como-comprar', '/envio', '/privacidade', '/termos-de-uso', '/trocas-e-devolucoes'];
  return routes.map((route) => ({ url: `${siteUrl}${route}`, changeFrequency: route === '' || route === '/loja' ? 'daily' : 'monthly', priority: route === '' ? 1 : route === '/loja' ? 0.9 : 0.6 }));
}
