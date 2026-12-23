import type { Metadata } from 'next';
import { products, getProductPrice } from '@/data/catalog';
import { SITE_URL } from '@/lib/site';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((item) => item.id === id);
  if (!product) return { title: 'Produto não encontrado', robots: { index: false, follow: false } };
  const price = getProductPrice(product).toFixed(2).replace('.', ',');
  const description = (product.description || `${product.name} na Ollits Skate Shop por R$ ${price}. Pague no Pix ou cartão e receba em todo o Brasil.`).slice(0, 160);
  const image = product.images[0]?.src;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/produto/${product.id}` },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: `${SITE_URL}/produto/${product.id}`,
      siteName: 'Ollits Skate Shop',
      title: `${product.name} | Ollits Skate Shop`,
      description,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}
