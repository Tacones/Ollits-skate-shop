import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { CartProvider } from '@/components/cart-provider';
import { WhatsAppFloat } from '@/components/whatsapp-float';
import { AnalyticsScripts } from '@/components/analytics-scripts';
import { MetaCheckoutTracker } from '@/components/meta-pixel-trackers';
import { AuthProvider } from '@/components/auth-provider';

import { SITE_URL as siteUrl } from '@/lib/site';
const siteTitle = 'Ollits Skate Shop | Skates, shapes e acessórios';
const siteDescription = 'Encontre shapes, skates completos, trucks, rodas, rolamentos, peças e roupas para montar seu próximo setup na Ollits Skate Shop.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: '%s | Ollits Skate Shop' },
  description: siteDescription,
  applicationName: 'Ollits Skate Shop',
  keywords: ['skate shop', 'skateboard', 'shape', 'skate completo', 'trucks', 'rodas', 'rolamentos', 'acessórios para skate'],
  authors: [{ name: 'Ollits Skate Shop' }],
  creator: 'Ollits Skate Shop',
  alternates: { canonical: '/' },
  icons: { icon: [{url:'/favicon.svg', type:'image/svg+xml'}], apple: '/favicon.svg' },
  openGraph: { type: 'website', locale: 'pt_BR', url: siteUrl, siteName: 'Ollits Skate Shop', title: siteTitle, description: siteDescription, images: [{ url: '/ollits-logo.png', alt: 'Ollits Skate Shop' }] },
  twitter: { card: 'summary', title: siteTitle, description: siteDescription, images: ['/ollits-logo.png'] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  other: { 'facebook-domain-verification': '3p1m42h0pucejmtnmvegnzk0qa5yks' },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'Ollits Skate Shop', url: siteUrl, logo: `${siteUrl}/ollits-logo.png`, identifier: { '@type': 'PropertyValue', propertyID: 'CNPJ', value: '20.920.528/0001-96' } },
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'Ollits Skate Shop', url: siteUrl, description: siteDescription, publisher: { '@id': `${siteUrl}/#organization` }, inLanguage: 'pt-BR' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><AnalyticsScripts /><AuthProvider><CartProvider><MetaCheckoutTracker /><Header /><main className="page-transition">{children}</main><Footer /><WhatsAppFloat /></CartProvider></AuthProvider></body></html>;
}
