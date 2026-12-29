import Link from 'next/link';
import { ResilientImage } from '@/components/resilient-image';
import { ProductCard } from '@/components/product-card';
import { CustomerTestimonials } from '@/components/customer-testimonials';
import { HomeCarousel, type HomeSlide } from '@/components/home-carousel';
import { ParentKitCard } from '@/components/parent-kit-card';
import { ProductRail } from '@/components/product-rail';
import { BrandsSlide } from '@/components/brands-slide';
import { HowToBuild, type BuildStep } from '@/components/how-to-build';
import { getProductPrice, products, productsByCategory, rotatingProductByCategory } from '@/data/catalog';
import type { Product, ProductCategory } from '@/data/catalog-schema';
import { ageBands, builderPresets, formatBRL, parentKits } from '@/lib/parents';
import { whatsappUrl } from '@/lib/whatsapp';

const kits = parentKits();
const safeKit = kits.find((kit) => kit.slug === 'kit-seguro') ?? kits[0];
const builderPreset = builderPresets()[0];
const complete = rotatingProductByCategory('Skate Completo');

const slides: HomeSlide[] = [
  {
    eyebrow: 'Para pais e mães · sem entender de skate',
    title: 'O primeiro skate certo para seu filho',
    text: safeKit
      ? `${safeKit.name}: skate montado, capacete e proteções por ${formatBRL(safeKit.total)}, com frete grátis. Tamanho certo, sem adivinhar peça.`
      : 'Tamanho certo, montado e seguro — sem você precisar entender de skate.',
    cta: 'Ver kits para pais',
    href: '#kits',
    image: safeKit?.items[0]?.images[0]?.src ?? '/ollits-logo.png',
    imageAlt: safeKit?.items[0]?.name ?? 'Ollits Skate Shop',
    tone: 'dark',
  },
  {
    eyebrow: 'Monte seu skate guiado',
    title: 'Montamos e enviamos pronto',
    text: builderPreset
      ? `Comece pelo preset ${builderPreset.name} (${formatBRL(builderPreset.total)}), com peças compatíveis, lixa e parafusos inclusos.`
      : 'Peças compatíveis, lixa e parafusos inclusos, revisado antes do envio.',
    cta: 'Montar meu skate',
    href: '/monte-seu-skate',
    image: builderPreset?.items[0]?.images[0]?.src ?? complete?.images[0]?.src ?? '/ollits-logo.png',
    imageAlt: builderPreset?.items[0]?.name ?? 'Monte seu skate na Ollits',
    tone: 'red',
  },
  {
    eyebrow: 'Primeira compra',
    title: '10% OFF com OLLITS10',
    text: 'Use o cupom na sacola e aproveite frete grátis em pedidos a partir de R$ 299, Pix e até 6x no cartão.',
    cta: 'Ver skates completos',
    href: '/loja?categoria=Skate%20Completo',
    image: complete?.images[0]?.src ?? '/ollits-logo.png',
    imageAlt: complete?.name ?? 'Skates completos Ollits',
    tone: 'light',
  },
  {
    eyebrow: 'Frete grátis acima de R$ 299',
    title: 'Pix ou até 6x no cartão',
    text: 'Pagamento rápido no Pix ou parcelado no cartão, com envio para todo o Brasil e rastreio do pedido.',
    cta: 'Ver promoções',
    href: '#promocoes',
    image: complete?.images[0]?.src ?? '/ollits-logo.png',
    imageAlt: complete?.name ?? 'Promoções Ollits',
    tone: 'dark',
  },
];

const categories: Array<{ name: string; label: string; href: string; product?: Product }> = [
  { name: 'Completos', label: 'Pronto para andar', href: '/loja?categoria=Skate%20Completo', product: rotatingProductByCategory('Skate Completo') },
  { name: 'Shapes', label: 'A tábua do skate', href: '/loja?categoria=Shapes', product: rotatingProductByCategory('Shapes') },
  { name: 'Trucks', label: 'Controle e estabilidade', href: '/loja?categoria=Trucks', product: rotatingProductByCategory('Trucks') },
  { name: 'Rodas', label: 'Velocidade e aderência', href: '/loja?categoria=Rodas', product: rotatingProductByCategory('Rodas') },
  {
    name: 'Proteção',
    label: 'Capacete e proteções',
    href: '/loja?categoria=Acess%C3%B3rios',
    product: products.find((product) => product.available && product.images[0] && /capacete/i.test(product.name)),
  },
  { name: 'Tênis e roupas', label: 'Estilo para o rolê', href: '/tenis', product: rotatingProductByCategory('Tênis') },
];

const benefits = [
  ['Frete grátis', 'acima de R$ 299'],
  ['Montado e pronto', 'sem montar em casa'],
  ['Até 6x', 'no cartão de crédito'],
  ['Pix disponível', 'pagamento rápido'],
  ['Troca de tamanho', 'em até 7 dias'],
  ['WhatsApp humano', 'ajuda no tamanho'],
] as const;

function highlightFrom(category: ProductCategory, used: Set<string>) {
  const candidates = productsByCategory(category)
    .filter((product) => product.available && product.images[0] && !used.has(product.id))
    .sort((a, b) => getProductPrice(a) - getProductPrice(b));
  // Nem o mais barato nem o mais caro: destaque com preço de família.
  const pick = candidates[Math.min(candidates.length - 1, Math.floor(candidates.length * 0.35))];
  if (pick) used.add(pick.id);
  return pick;
}

const usedHighlights = new Set<string>(kits.flatMap((kit) => kit.items.map((item) => item.id)));
const highlights = ([
  'Skate Completo', 'Shapes', 'Trucks', 'Rodas', 'Tênis', 'Vestuário', 'Acessórios', 'Rolamentos',
] as ProductCategory[])
  .map((category) => highlightFrom(category, usedHighlights))
  .filter((product): product is Product => Boolean(product));

function pickProducts(filter: (product: Product) => boolean, limit = 4) {
  return products
    .filter((product) => product.available && product.images[0] && filter(product))
    .sort((a, b) => getProductPrice(a) - getProductPrice(b))
    .slice(0, limit);
}
const protectionPicks = pickProducts((product) => /capacete|kit prote/i.test(product.name));
const completePicks = pickProducts((product) => product.category === 'Skate Completo');
const partsPicks = [
  highlightFrom('Shapes', usedHighlights),
  highlightFrom('Trucks', usedHighlights),
  highlightFrom('Rodas', usedHighlights),
  highlightFrom('Rolamentos', usedHighlights),
].filter((product): product is Product => Boolean(product));

const promoPicks = products
  .filter((product) => product.available && product.images[0] && product.promotionalPrice !== undefined && product.discountPercent)
  .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
  .slice(0, 12);
const topPromo = promoPicks[0];
const brandCounts = new Map<string, number>();
for (const product of products) {
  if (product.available && product.brand) brandCounts.set(product.brand, (brandCounts.get(product.brand) ?? 0) + 1);
}
const topBrands = [...brandCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([brand]) => brand);
// Marcas com logo real no banner parceiras entram sempre que a loja vende.
const logoBrands = ['Baker Skateboards', 'Cisco Skateboard', 'Diamond Suppy', 'Independent Trucks', 'Spitfire Wheels', 'Venture Trucks']
  .filter((brand) => brandCounts.has(brand));
const homeBrands = [...new Set([...logoBrands, ...topBrands])].slice(0, 28);

function buildStep(title: string, text: string, href: string, match: RegExp): BuildStep {
  const product = products.find((item) => item.available && item.images[0] && match.test(item.name));
  return { title, text, href, image: product?.images[0]?.src, imageAlt: product?.name ?? title };
}
const buildSteps: BuildStep[] = [
  buildStep('1 · O shape', 'A tábua é a base de tudo: o tamanho certo depende da idade, altura e número do pé. Maple dura mais e responde melhor nas manobras.', '/loja?categoria=Shape%20Maple', /^shape/i),
  buildStep('2 · A lixa', 'Colada no topo do shape, é ela que segura o pé. Sem lixa boa, o tênis escorrega e a manobra não sai.', '/loja?categoria=Lixas', /^lixa/i),
  buildStep('3 · Os trucks', 'Os eixos que ligam as rodas ao shape e fazem a curva. Precisam casar com a largura do shape para o skate ficar estável.', '/loja?categoria=Trucks', /^truck/i),
  buildStep('4 · As rodas', 'Tamanho e dureza mudam o rolê: rodas maiores e macias para rua áspera, menores e duras para pista lisa.', '/loja?categoria=Rodas', /^roda/i),
  buildStep('5 · Os rolamentos', 'Ficam dentro das rodas e decidem o quanto o skate desliza. Rolamento bom é skate que anda longe com pouco impulso.', '/loja?categoria=Rolamentos', /rolamento/i),
  buildStep('6 · Parafusos e revisão', 'Parafusos prendem os trucks ao shape. Apertou, revisou, testou o giro das rodas: pronto para andar.', '/monte-seu-skate', /^parafuso/i),
];

function Showcase({ eyebrow, title, text, href, linkLabel, image, imageAlt, tone, items }: {
  eyebrow: string; title: string; text: string; href: string; linkLabel: string;
  image?: string; imageAlt: string; tone: 'dark' | 'red' | 'light'; items: Product[];
}) {
  const banner = tone === 'dark' ? 'bg-[#171614] text-white' : tone === 'red' ? 'bg-[var(--accent)] text-white' : 'bg-[#eeece6] text-black';
  return (
    <section className="container-ollits scroll-mt-16 py-8 md:py-12" aria-label={title}>
      <div className={`mb-5 grid overflow-hidden rounded-3xl md:grid-cols-[1.2fr_.8fr] ${banner}`}>
        <div className="p-6 md:p-9">
          <p className="eyebrow opacity-60">{eyebrow}</p>
          <h2 className="display mt-2 pt-1 text-4xl uppercase leading-[.95] sm:text-5xl">{title}</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed opacity-75">{text}</p>
          <Link href={href} className={tone === 'light' ? 'btn-dark mt-5' : 'btn-light mt-5'}>{linkLabel} →</Link>
        </div>
        <div className="relative min-h-[180px] bg-[#ebe9e2] md:min-h-[240px]">
          {image ? <ResilientImage src={image} alt={imageAlt} fill sizes="(max-width:768px) 100vw, 40vw" className="object-contain p-6" /> : null}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}

function SectionTitle({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="eyebrow text-[var(--accent)]">{eyebrow}</p>
        <h2 className="display mt-2 text-4xl uppercase leading-[.85] sm:text-5xl md:text-6xl">{title}</h2>
      </div>
      {href && linkLabel ? <Link href={href} className="text-[10px] font-black uppercase underline underline-offset-4">{linkLabel} ↗</Link> : null}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <HomeCarousel slides={slides} />

      <section aria-label="Benefícios da Ollits" className="border-b border-black/10 bg-white">
        <div className="container-ollits grid grid-cols-2 gap-x-4 gap-y-3 py-4 sm:grid-cols-3 lg:grid-cols-6">
          {benefits.map(([title, subtitle]) => (
            <div key={title} className="border-l-2 border-[var(--accent)] pl-3">
              <p className="text-[10px] font-black uppercase tracking-wider">{title}</p>
              <p className="mt-0.5 text-[11px] text-black/55">{subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      <ProductRail eyebrow="Selecionados da loja" title="Destaques" href="/loja" linkLabel="Ver tudo" items={highlights} />

      <div id="promocoes" className="scroll-mt-32">
        <ProductRail eyebrow={topPromo ? `Até ${topPromo.discountPercent}% OFF em itens selecionados` : 'Preço menor, mesmo rolê'} title="Promoções" href="/loja" linkLabel="Ver ofertas" items={promoPicks} dark />
      </div>

      <section id="comece-aqui" className="scroll-mt-40 border-y border-black/10 bg-[#242321] py-8 text-white md:py-12" aria-labelledby="idade-title">
        <div className="container-ollits">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-white/60">Comece aqui · primeiro skate sem errar o tamanho</p>
              <h2 id="idade-title" className="display mt-2 text-4xl uppercase leading-[.85] sm:text-5xl md:text-6xl">Escolha pela idade</h2>
            </div>
            <Link href="/guia" className="text-[10px] font-black uppercase underline underline-offset-4">Guia de tamanho ↗</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {ageBands.map((band) => (
              <Link key={band.slug} href={`/primeiro-skate/${band.slug}`} className="group border border-white/25 p-4 transition hover:border-white hover:bg-white/5 sm:p-5">
                <p className="display text-3xl uppercase sm:text-4xl">{band.label}</p>
                <p className="mt-2 text-xs leading-relaxed text-white/65">{band.height} · shape {band.shapeSize}</p>
                <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-white underline underline-offset-4">Ver skates certos ↗</p>
              </Link>
            ))}
          </div>
          <a
            href={whatsappUrl('Olá, Ollits! Não entendo de skate e quero comprar o primeiro skate para meu filho(a). Pode me ajudar a escolher o tamanho?')}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-5"
          >
            Não sei, me ajuda no WhatsApp
          </a>
        </div>
      </section>

      <section id="kits" className="container-ollits scroll-mt-24 py-10 md:py-14" aria-labelledby="kits-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-[var(--accent)]">Kits fechados, preço fechado</p>
            <h2 id="kits-title" className="display mt-2 text-4xl uppercase leading-[.85] sm:text-5xl md:text-6xl">Compre sem errar</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-black/60">Três kits com produtos reais da loja. Sem adivinhar peça e sem faltar nada para começar.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {kits.map((kit) => <ParentKitCard key={kit.slug} kit={kit} featured={kit.slug === 'kit-seguro'} />)}
        </div>
      </section>

      <section className="container-ollits py-8 md:py-12" aria-labelledby="categorias-title">
        <SectionTitle eyebrow="Navegue por categoria" title="Categorias" href="/loja" linkLabel="Ver tudo" />
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link key={category.name} href={category.href} className="group overflow-hidden border border-black/10 bg-white transition hover:border-black">
              <div className="relative aspect-square bg-[#ebe9e2]">
                {category.product?.images[0] ? (
                  <ResilientImage src={category.product.images[0].src} alt={category.label} fill sizes="(max-width:640px) 33vw, (max-width:1024px) 33vw, 16vw" className="object-contain p-3 transition duration-300 group-hover:scale-105 sm:p-4" />
                ) : null}
              </div>
              <div className="p-3">
                <p className="text-[10px] font-black uppercase tracking-wider sm:text-xs">{category.name}</p>
                <p className="mt-1 hidden text-[11px] leading-snug text-black/55 sm:block">{category.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Showcase
        eyebrow="Segurança primeiro"
        title="Capacete e proteções"
        text="Antes da primeira manobra, proteção: capacete e kit de joelheira/cotoveleira no tamanho da criança."
        href="/loja?para=seguranca"
        linkLabel="Ver proteção"
        image={protectionPicks[0]?.images[0]?.src}
        imageAlt={protectionPicks[0]?.name ?? 'Proteção para skate'}
        tone="red"
        items={protectionPicks}
      />

      <div className="border-y border-black/10 bg-white">
        <Showcase
          eyebrow="Pronto para andar"
          title="Skates completos"
          text="Montado, revisado e pronto para abrir a caixa e sair andando — sem escolher peça por peça."
          href="/loja?categoria=Skate%20Completo"
          linkLabel="Ver completos"
          image={completePicks[0]?.images[0]?.src}
          imageAlt={completePicks[0]?.name ?? 'Skate completo'}
          tone="dark"
          items={completePicks}
        />
      </div>

      <Showcase
        eyebrow="Para montar e evoluir"
        title="Peças do setup"
        text="Shape, truck, roda e rolamento com ajuda de compatibilidade no guia e no Monte seu Skate."
        href="/monte-seu-skate"
        linkLabel="Montar guiado"
        image={partsPicks[0]?.images[0]?.src}
        imageAlt={partsPicks[0]?.name ?? 'Peças de skate'}
        tone="light"
        items={partsPicks}
      />

      <HowToBuild steps={buildSteps} />

      <BrandsSlide brands={homeBrands} />

      <CustomerTestimonials />

      <section className="container-ollits pb-10 md:pb-14">
        <div className="grid gap-3 md:grid-cols-2">
          <Link href="/guia" className="group bg-[#242321] p-6 text-white transition hover:bg-black md:p-8">
            <p className="eyebrow text-white/55">Guia para pais</p>
            <h2 className="display mt-3 text-4xl uppercase leading-[.85] sm:text-5xl">Qual tamanho<br />comprar?</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">Idade, altura e número do pé viram tamanho de shape, truck e roda — em linguagem simples.</p>
            <span className="btn-light mt-5">Abrir o guia ↗</span>
          </Link>
          <Link href="/noticias" className="group bg-[var(--accent)] p-6 text-white transition hover:bg-black md:p-8">
            <p className="eyebrow text-white/65">Cultura e notícias</p>
            <h2 className="display mt-3 text-4xl uppercase leading-[.85] sm:text-5xl">O skate em<br />movimento</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">Atletas, campeonatos, estilo e histórias da cena, com redação própria e fonte indicada.</p>
            <span className="btn-light mt-5">Ler notícias ↗</span>
          </Link>
        </div>
      </section>
    </>
  );
}
