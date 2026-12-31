import Script from 'next/script';
import { MetaRouteTracker } from '@/components/meta-pixel-trackers';

const gaId = process.env.NEXT_PUBLIC_GA_ID;
const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
// Dataset/Pixel Meta da Ollits (ID público, fixo: não depender de variável
// de ambiente, que poderia apontar para um Pixel antigo e zerar os eventos).
const META_PIXEL_ID = '1171132035672719';

// Script inline executado no parse do HTML (não depende da hidratação do
// React nem do next/script afterInteractive): cria a fila do fbq, carrega o
// fbevents.js e dispara o PageView inicial.
const metaPixelScript = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');window.__ollitsPageViewId='pageview-'+Date.now()+'-'+Math.random().toString(36).slice(2,10);fbq('track','PageView',{},{eventID:window.__ollitsPageViewId});`;

export function AnalyticsScripts() {
  return <>
    <script id="meta-pixel" dangerouslySetInnerHTML={{ __html: metaPixelScript }} />
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        height="1"
        width="1"
        style={{ display: 'none' }}
        src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        alt=""
      />
    </noscript>
    {gaId ? <>
      <Script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || []; function gtag(){window.dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', ${JSON.stringify(gaId)}, { anonymize_ip: true });`}</Script>
    </> : null}
    {gtmId ? <Script id="google-tag-manager" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}</Script> : null}
    <MetaRouteTracker />
  </>;
}
