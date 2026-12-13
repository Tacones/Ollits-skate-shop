import Link from 'next/link';
import { ResilientImage } from '@/components/resilient-image';
import { ProductCard } from '@/components/product-card';
import { CustomerTestimonials } from '@/components/customer-testimonials';
import { HomeBannerCarousel } from '@/components/home-banner-carousel';
import { NewsCarousel } from '@/components/news-carousel';
import { featuredProducts, productsByCategory } from '@/data/catalog';
import { editorialNews } from '@/data/editorial-news';

const categories = [
  { name: 'SHAPES', label: 'A base do seu skate', filter: 'Shapes', tone: 'bg-[#ebe8dc]' },
  { name: 'TRUCKS', label: 'Controle e estabilidade', filter: 'Trucks', tone: 'bg-[#e2e8d8]' },
  { name: 'RODAS', label: 'Velocidade e aderência', filter: 'Rodas', tone: 'bg-[#e7e3e0]' },
  { name: 'ROLAMENTOS', label: 'Giro mais suave', filter: 'Rolamentos', tone: 'bg-[#dfe5e8]' },
  { name: 'ACESSÓRIOS', label: 'Peças para seu setup', filter: 'Acessórios', tone: 'bg-[#eee3d7]' },
  { name: 'VESTUÁRIO', label: 'Vista a cultura', filter: 'Vestuário', tone: 'bg-[#e4e1eb]' },
  { name: 'TÊNIS', label: 'Conforto para o rolê', filter: 'Tênis', tone: 'bg-[#e6ded7]' },
  { name: 'SKATE COMPLETO', label: 'Pronto para andar', filter: 'Skate Completo', tone: 'bg-[#dfe4dc]' },
  { name: 'LONGBOARD', label: 'Para deslizar longe', filter: 'Longboard', tone: 'bg-[#e4e0eb]' },
] as const;

const categoryProducts = categories.map((category) => ({
  ...category,
  product: productsByCategory(category.filter)[0],
})).filter((item) => item.product?.available && item.product.images[0]);

const categoriesWithImages = categories.map((item) => ({
  ...item,
  image: productsByCategory(item.filter).find((product) => product.available && product.images[0])?.images[0],
}));

const offerSlides = categoryProducts;
const bestSellerProducts = [
  categoryProducts.find((item) => item.filter === 'Skate Completo')?.product,
  categoryProducts.find((item) => item.filter === 'Tênis')?.product,
  categoryProducts.find((item) => item.filter === 'Shapes')?.product,
  categoryProducts.find((item) => item.filter === 'Vestuário')?.product,
].filter((product): product is NonNullable<typeof product> => Boolean(product));

const promoProduct = featuredProducts.find((product) => product.promotionalPrice && product.images[0]) ?? featuredProducts.find((product) => product.images[0]);
const bannerProduct = bestSellerProducts[0] ?? featuredProducts.find((product) => product.images[0]);
const homeBanners = [
  { eyebrow: 'Ollits Skate Shop', title: 'Seu próximo rolê começa aqui.', description: 'Produtos reais do catálogo, curadoria independente e ajuda para montar um setup do seu jeito — mesmo se você estiver começando agora.', cta: 'Conhecer a loja', href: '/loja', tone: 'bg-[#242321]' },
  { eyebrow: 'Setup sem complicação', title: 'Do primeiro shape ao skate completo.', description: 'Shapes, trucks, rodas, tênis e vestuário separados por categoria para você escolher com calma e comprar com segurança.', cta: 'Montar meu skate', href: '/monte-seu-skate', tone: 'bg-[#354337]', product: bannerProduct },
  { eyebrow: 'Ofertas com preço real', title: 'Promoções que aparecem no catálogo.', description: 'Quando existe preço promocional, mostramos também o valor original. Confira as condições vigentes e escolha sua próxima peça.', cta: 'Ver promoções', href: '/loja', tone: 'bg-[#6d302f]', product: promoProduct, badge: promoProduct?.discountPercent ? `${promoProduct.discountPercent}% OFF` : 'Oferta' },
  { eyebrow: 'Frete e oportunidade', title: 'Frete grátis* e queima de estoque.', description: 'Aproveite a seleção de produtos com condições especiais enquanto durarem as unidades disponíveis. Consulte as regras de frete grátis por produto, região e campanha.', cta: 'Ver seleção', href: '/loja', tone: 'bg-[#3e3b48]', product: promoProduct, badge: 'Seleção' },
];

const benefits = [
  ['▣', 'Frete para todo Brasil', 'Consulte as condições'],
  ['✓', 'Compra segura', 'Pagamento protegido'],
  ['▤', 'Até 6x sem juros', 'No cartão de crédito'],
  ['↺', 'Pix disponível', 'Pagamento rápido e seguro'],
  ['◌', 'Ajuda com seu setup?', 'Fale com a Ollits'],
];

export default function Home() {
  return <>
    <HomeBannerCarousel slides={homeBanners} />
    <section className="home-offers border-y border-black/10 bg-[#242321] py-4 text-white sm:py-6" aria-labelledby="ofertas-title">
      <div className="container-ollits">
        <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
          <div><p className="eyebrow text-[var(--acid)]">Ofertas em movimento</p><h2 id="ofertas-title" className="display mt-2 text-4xl uppercase leading-[.8] sm:text-6xl">Escolha seu<br />próximo rolê.</h2></div>
          <Link href="/loja" className="hidden text-[10px] font-black uppercase underline underline-offset-4 sm:block">Ver catálogo ↗</Link>
        </div>
      </div>
      <div className="offers-marquee" role="region" aria-label="Ofertas por categoria">
        <div className="offers-track">
          {[...offerSlides, ...offerSlides].map((item, index) => <Link key={`${item.product.id}-${index}`} href={`/produto/${item.product.id}`} className="offer-slide group">
            <div className="offer-slide-image"><ResilientImage src={item.product.images[0].src} alt={item.product.name} fill sizes="(max-width:640px) 78vw, 330px" className="object-contain p-7 transition duration-500 group-hover:scale-105" /></div>
            <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6"><div><span className="inline-flex bg-[var(--accent)] px-2 py-1 text-[9px] font-black uppercase tracking-wider text-white">Até 40% OFF*</span><p className="eyebrow mt-5 text-white/50">{item.name}</p><h3 className="mt-2 line-clamp-2 text-lg font-black uppercase leading-tight">{item.product.name}</h3></div><div className="mt-5 flex items-end justify-between gap-3"><div><p className="text-[10px] uppercase tracking-wider text-white/45">A partir de</p><p className="mt-1 text-xl font-black">R$ {item.product.price.toFixed(2).replace('.', ',')}</p></div><span className="text-2xl transition group-hover:translate-x-1">↗</span></div></div>
          </Link>)}
        </div>
      </div>
      <div className="container-ollits mt-3"><p className="text-[9px] leading-relaxed text-white/40">*Campanhas e descontos variam conforme o produto, período e disponibilidade. O preço exibido é o valor vigente no catálogo.</p></div>
    </section>

    <section className="container-ollits py-5 md:py-8">
      <div className="home-hero grid gap-4 overflow-hidden bg-[#242321] text-white md:grid-cols-[1.05fr_.95fr]">
        <div className="flex flex-col justify-between p-6 sm:p-8 md:p-10"><div><p className="eyebrow text-white/65">Produtos reais do catálogo Ollits</p><h1 className="display mt-8 max-w-xl text-5xl uppercase leading-[.82] text-white sm:text-6xl md:text-8xl">Seu próximo<br /><span className="text-[var(--acid)]">rolê começa</span><br />aqui.</h1><p className="mt-6 max-w-md text-sm leading-relaxed text-white/70">Shapes, skates, tênis e peças escolhidos para acompanhar sua próxima sessão.</p></div><Link href="/monte-seu-skate" className="mt-8 inline-block w-fit border border-white px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-white hover:text-black">Montar meu skate ↗</Link></div>
        <div className="home-hero-products relative min-h-[340px] overflow-hidden bg-[#e8e5dc] p-4 sm:p-6"><div className="home-hero-art flex h-full min-h-[300px] flex-col justify-between bg-[#d8d5ca] p-7 text-[#242321] sm:p-10"><div className="flex items-start justify-between"><p className="eyebrow">Ollits / 001</p><span className="text-3xl font-black text-[var(--accent)]">↗</span></div><div><p className="display text-7xl uppercase leading-[.72] sm:text-8xl">Rua.<br /><span className="text-[var(--accent)]">Setup.</span><br />Cultura.</p><p className="mt-6 max-w-xs text-xs font-bold uppercase leading-relaxed text-black/55">Escolha suas peças, monte seu setup e faça a próxima sessão acontecer.</p></div><div className="flex items-center justify-between border-t border-black/20 pt-4"><span className="eyebrow">Skate shop independente</span><span className="text-[10px] font-black uppercase">Desde agora.</span></div></div></div>
      </div>
    </section>

    <section className="benefits-marquee border-y border-black/10 bg-white" aria-label="Benefícios da Ollits"><div className="benefits-track">{[...benefits, ...benefits].map(([icon, title, subtitle], index) => <div className="benefit-item" key={`${title}-${index}`}><span className="benefit-icon" aria-hidden="true">{icon}</span><div><p>{title}</p><small>{subtitle}</small></div></div>)}</div></section>

    <section className="container-ollits py-12 md:py-20"><div className="mb-8 flex items-end justify-between"><div><p className="eyebrow text-[var(--accent)]">Navegue por categoria</p><h2 className="display mt-3 text-5xl uppercase leading-[.8] md:text-7xl">Encontre seu<br />setup</h2></div><Link href="/loja" className="text-[10px] font-black uppercase underline">Ver todas ↗</Link></div><div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">{categoriesWithImages.map((item) => <Link key={item.name} href={`/loja?categoria=${encodeURIComponent(item.filter)}`} className={`group flex min-h-[225px] flex-col overflow-hidden ${item.tone} md:min-h-[270px]`}><div className="relative flex min-h-[150px] flex-1 items-center justify-center overflow-hidden md:min-h-[180px]">{item.image && <ResilientImage src={item.image.src} alt={item.label} fill sizes="(max-width:768px) 50vw,33vw" className="object-contain p-5 opacity-85 mix-blend-multiply transition duration-500 group-hover:scale-105 md:p-8" />}</div><div className="flex items-start justify-between gap-3 border-t border-black/10 bg-white/50 px-4 py-4 md:px-7 md:py-5"><div><span className="eyebrow">{item.name}</span><p className="mt-2 max-w-[170px] text-xs font-bold uppercase leading-tight">{item.label}</p></div><span className="shrink-0 text-xl transition group-hover:translate-x-1">↗</span></div></Link>)}</div></section>

    <section className="border-y border-black/10 bg-[#eeece6] py-12 md:py-20"><div className="container-ollits"><div className="mb-8 flex items-end justify-between"><div><p className="eyebrow text-[var(--accent)]">Um produto de cada departamento</p><h2 className="display mt-3 text-5xl uppercase leading-[.8] md:text-7xl">Conheça<br />a Ollits</h2></div><Link href="/loja" className="text-[10px] font-black uppercase underline">Ver produtos ↗</Link></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{categoryProducts.map((item) => <ProductCard key={item.product.id} product={item.product} />)}</div></div></section>

    <section className="container-ollits py-12 md:py-20"><div className="mb-8 flex items-end justify-between"><div><p className="eyebrow text-[var(--accent)]">Seleção Ollits</p><h2 className="display mt-3 text-5xl uppercase leading-[.8] md:text-7xl">Mais<br />vendidos</h2></div><Link href="/loja" className="text-[10px] font-black uppercase underline">Ver catálogo ↗</Link></div><p className="mb-8 max-w-xl text-sm leading-relaxed text-black/60">Uma seleção dos produtos que mais chamam atenção de quem está montando ou renovando o setup.</p><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{bestSellerProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div></section>

    <CustomerTestimonials />

    <section className="border-y border-black/10 bg-[#e5e2d9] py-12 md:py-20"><div className="container-ollits"><div className="mb-8 flex items-end justify-between gap-5"><div><p className="eyebrow text-[var(--accent)]">Notícias e cultura</p><h2 className="display mt-3 text-5xl uppercase leading-[.8] md:text-7xl">O skate<br />em movimento.</h2><p className="mt-5 max-w-xl text-sm leading-relaxed text-black/60">Atletas, campeonatos, estilo e histórias da cena — com redação própria e fonte indicada.</p></div><Link href="/noticias" className="hidden text-[10px] font-black uppercase underline sm:block">Ver todas ↗</Link></div><NewsCarousel items={editorialNews.slice(0, 3)} /><Link href="/noticias" className="mt-5 inline-block text-[10px] font-black uppercase underline sm:hidden">Abrir notícias ↗</Link></div></section>

    <section className="container-ollits pb-12 md:pb-20"><div className="grid gap-4 md:grid-cols-2"><Link href="/culture" className="group min-h-[280px] bg-[#242321] p-7 text-white md:p-10"><div className="flex h-full flex-col justify-between"><p className="eyebrow text-white/45">Cultura Ollits</p><div><h2 className="display text-6xl uppercase leading-[.75] text-white md:text-8xl">Mais que<br /><span className="text-[var(--acid)]">skate.</span></h2><p className="mt-6 text-[10px] font-black uppercase underline">Conheça nossa história ↗</p></div></div></Link><div className="flex min-h-[280px] flex-col justify-between bg-[#c95751] p-7 text-white md:p-10"><p className="eyebrow text-white/65">Na rua desde agora</p><h2 className="display max-w-lg text-5xl uppercase leading-[.82] text-white sm:text-6xl md:text-8xl">Feito para<br />a próxima<br />sessão.</h2></div></div></section>
  </>;
}
