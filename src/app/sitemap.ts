import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { products } from '@/data/catalog';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/loja', '/trucks', '/vestuario', '/tenis', '/feminino', '/masculino', '/monte-seu-skate', '/guia', '/primeiro-skate/5-a-7-anos', '/primeiro-skate/8-a-11-anos', '/primeiro-skate/12-anos-ou-mais', '/culture', '/noticias', '/quem-somos', '/como-comprar', '/envio', '/privacidade', '/termos-de-uso', '/trocas-e-devolucoes'];
  const staticRoutes = routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === '' || route === '/loja' ? 'daily' as const : 'monthly' as const,
    priority: route === '' ? 1 : route === '/loja' ? 0.9 : 0.6,
  }));
  const productRoutes = products
    .filter((product) => product.available)
    .map((product) => ({
      url: `${SITE_URL}/produto/${product.id}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
  return [...staticRoutes, ...productRoutes];
}
