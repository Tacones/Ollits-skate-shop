import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import { ResilientImage } from '@/components/resilient-image';
import { featuredProducts } from '@/data/products';

const shortcuts = [
  { label: 'Shapes', text: 'Marfim, maple e fiber glass', href: '/loja?categoria=Shapes', tone: 'bg-[#e4dfbd]' },
  { label: 'Skates completos', text: 'Prontos para sua próxima sessão', href: '/loja?categoria=Skate%20Completo', tone: 'bg-[#d7e0e3]' },
  { label: 'Peças', text: 'Monte e ajuste seu setup', href: '/loja?categoria=Acessórios', tone: 'bg-[#ead9cf]' },
  { label: 'Vestuário', text: 'Vista a cultura do skate', href: '/vestuario', tone: 'bg-[#ded9e6]' },
];

const heroProduct = featuredProducts.find((product) => product.category.startsWith('Shape ')) ?? featuredProducts[0];
const launches = featuredProducts.filter((product) => product.available && product.images[0]).slice(0, 8);

export default function Home() {
  return <>
    <section className="border-b border-black/10 bg-white"><div className="container-ollits grid gap-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
      {[['▣', 'Frete para todo Brasil', 'Consulte as condições'], ['✓', 'Compra protegida', 'Checkout Mercado Pago'], ['▤', 'Até 6x sem juros', 'No cartão de crédito'], ['◌', 'Ajuda com seu setup?', 'Fale com a Ollits']].map(([icon, title, subtitle]) => <div key={title} className="flex items-center gap-3 border-black/10 sm:border-r sm:pr-4 last:border-0"><span className="text-2xl text-[var(--accent)]">{icon}</span><div><p className="text-[10px] font-black uppercase">{title}</p><p className="text-[10px] text-black/55">{subtitle}</p></div></div>)}
    </div></section>

    <section className="container-ollits py-5 md:py-8"><div className="relative min-h-[420px] overflow-hidden bg-[#d9d36b] md:min-h-[500px]">
      <div className="absolute inset-0 grid-lines opacity-30" />
      <div className="relative z-10 grid min-h-[420px] md:min-h-[500px] md:grid-cols-[.9fr_1.1fr]">
        <div className="flex flex-col justify-between p-7 sm:p-10 md:p-14"><div><p className="eyebrow">Coleção Ollits · lançamentos</p><h1 className="display mt-5 max-w-xl text-6xl uppercase leading-[.78] sm:text-7xl md:text-8xl">Seu próximo<br/><span className="text-[var(--accent)]">rolê começa</span><br/>aqui.</h1></div><div><p className="max-w-xs text-sm font-bold leading-relaxed text-black/65">Shapes, peças e skates para você montar um setup com personalidade.</p><Link href="/loja" className="mt-6 inline-block bg-[#171614] px-5 py-4 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--accent)]">Ver lançamentos ↗</Link></div></div>
        <div className="relative m-4 flex items-center justify-center overflow-hidden bg-white/70 sm:m-8 md:m-10">{heroProduct?.images[0] ? <ResilientImage src={heroProduct.images[0].src} alt={heroProduct.name} fill sizes="(max-width: 768px) 90vw, 55vw" className="object-contain p-7 transition duration-700 hover:scale-105 sm:p-12" /> : null}<div className="absolute bottom-4 left-4 max-w-[70%] bg-white/85 px-3 py-2 text-[9px] font-black uppercase">{heroProduct?.name}</div></div>
      </div>
    </div></section>

    <section className="border-y border-black/10 bg-[#f1f0e9] py-10 md:py-14"><div className="container-ollits"><div className="mb-6 flex items-end justify-between gap-4"><div><p className="eyebrow text-[var(--accent)]">Encontre seu próximo setup</p><h2 className="display mt-2 text-5xl uppercase leading-[.8] md:text-7xl">Compre por<br/>departamento</h2></div><Link href="/loja" className="hidden text-[10px] font-black uppercase underline sm:block">Ver tudo ↗</Link></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{shortcuts.map((item) => <Link key={item.label} href={item.href} className={`group min-h-[185px] ${item.tone} p-5 transition hover:-translate-y-1 md:min-h-[220px] md:p-7`}><div className="flex h-full flex-col justify-between"><span className="eyebrow">Ollits Skate Shop</span><div><h3 className="display text-4xl uppercase leading-[.82] md:text-5xl">{item.label}</h3><p className="mt-3 max-w-[210px] text-xs font-bold text-black/65">{item.text}</p><span className="mt-5 inline-block text-[10px] font-black uppercase underline">Explorar ↗</span></div></div></Link>)}</div></div></section>

    <section className="container-ollits py-12 md:py-20"><div className="mb-8 flex items-end justify-between"><div><p className="eyebrow text-[var(--accent)]">Seleção da Ollits</p><h2 className="display mt-2 text-5xl uppercase leading-[.8] md:text-7xl">Lançamentos</h2></div><Link href="/loja" className="text-[10px] font-black uppercase underline">Ver catálogo ↗</Link></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{launches.slice(0, 8).map((product) => <ProductCard key={product.id} product={product} />)}</div></section>

    <section className="container-ollits pb-12 md:pb-20"><div className="grid gap-4 md:grid-cols-2"><Link href="/monte-seu-skate" className="group min-h-[280px] bg-[#242321] p-7 text-white transition hover:bg-black md:p-10"><div className="flex h-full flex-col justify-between"><p className="eyebrow text-white/55">Monte do seu jeito</p><div><h2 className="display text-6xl uppercase leading-[.75] text-white md:text-8xl">Crie seu<br/><span className="text-[var(--acid)]">setup.</span></h2><p className="mt-6 text-[10px] font-black uppercase underline">Começar agora ↗</p></div></div></Link><Link href="/culture" className="group min-h-[280px] bg-[var(--accent)] p-7 text-white transition hover:bg-[#8f2027] md:p-10"><div className="flex h-full flex-col justify-between"><p className="eyebrow text-white/65">Cultura Ollits</p><div><h2 className="display text-6xl uppercase leading-[.75] md:text-8xl">Mais que<br/><span className="text-[#e8e4ca]">skate.</span></h2><p className="mt-6 text-[10px] font-black uppercase underline">Conheça nossa história ↗</p></div></div></Link></div></section>
  </>;
}
