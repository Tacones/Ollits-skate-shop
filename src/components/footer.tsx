import Link from 'next/link';
import { whatsappUrl } from '@/lib/whatsapp';
import { brandLogos } from './brand-logos';
import { WhatsAppMark } from './whatsapp-mark';

const socialLinks = [
  { label: 'Instagram da Ollits', href: 'https://www.instagram.com/ollitsskateshop/' },
  { label: 'Facebook da Ollits', href: 'https://www.facebook.com/ollitsskateshop/' },
] as const;

function InstagramIcon() {
  return <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>;
}

function FacebookIcon() {
  return <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.4V4.9c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8.3v3h2.5v7h2.7Z" /></svg>;
}

export function Footer() {
  return <footer className="mt-16 border-t border-black/10 bg-white">
    <div className="border-b border-black/10 bg-white py-8">
      <div className="container-ollits">
        <p className="eyebrow text-[var(--accent)]">Marcas parceiras</p>
        <h2 className="display mt-2 text-3xl uppercase leading-[.9]">Marcas que você encontra na Ollits</h2>
      </div>
      <div className="brand-marquee mt-6" aria-label="Logotipos das marcas parceiras">
        <div className="brand-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0" aria-hidden={copy === 1 || undefined}>
              {brandLogos.map(({ brand, logo }) => (
                <Link key={`${copy}-${brand}`} href={`/loja?marca=${encodeURIComponent(brand)}`} tabIndex={copy === 1 ? -1 : undefined} className="mx-2 block w-[180px] shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-white" aria-label={`Ver produtos ${brand}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logo} alt={`Logotipo ${brand}`} width={360} height={180} loading="lazy" className="h-auto w-full" />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="border-b border-black/10 bg-[#efede7]"><div className="container-ollits grid gap-6 py-8 text-sm md:grid-cols-4">
      <div><p className="eyebrow">Institucional</p><div className="mt-4 grid gap-2 text-black/65"><Link href="/quem-somos">Quem somos</Link><Link href="/culture">Nossa cultura</Link><Link href="/como-comprar">Como comprar</Link><Link href="/envio">Envio</Link></div></div>
      <div><p className="eyebrow">Ajuda</p><div className="mt-4 grid gap-2 text-black/65"><Link href="/trocas-e-devolucoes">Trocas e devoluções</Link><Link href="/privacidade">Política de privacidade</Link><Link href="/termos-de-uso">Termos de uso</Link><Link href="/carrinho">Minha sacola</Link></div></div>
      <div><p className="eyebrow">Atendimento</p><div className="mt-4 grid gap-2 text-black/65"><a href={whatsappUrl()} target="_blank" rel="noreferrer" className="font-black text-[var(--accent)] underline underline-offset-4">Fale com a Ollits no WhatsApp ↗</a><p>Segunda a sexta · 9h às 18h</p><p>Ajuda rápida para escolher seu setup</p></div></div>
      <div><p className="eyebrow">Pagamento e segurança</p><div className="mt-4 grid gap-2 text-black/65"><p>Pix e Mercado Pago</p><p>Cartão de crédito com checkout protegido</p><p>Ambiente com conexão segura (SSL)</p><div className="security-badge" aria-label="Site seguro com conexão HTTPS"><span className="security-badge-icon" aria-hidden="true">✓</span><span><strong>Site seguro</strong><small>Conexão HTTPS ativa</small></span></div></div></div>
    </div></div>
    <div className="bg-[#242321] text-white"><div className="container-ollits flex flex-col gap-5 py-8">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end"><div><p className="max-w-sm text-sm text-white/60">Equipamento, estilo e cultura para quem transforma qualquer lugar em uma sessão.</p><nav aria-label="Redes sociais da Ollits" className="mt-5 flex items-center gap-3"><a href={socialLinks[0].href} target="_blank" rel="noreferrer" aria-label={socialLinks[0].label} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white transition hover:border-[var(--accent)] hover:bg-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><InstagramIcon /></a><a href={socialLinks[1].href} target="_blank" rel="noreferrer" aria-label={socialLinks[1].label} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white transition hover:border-[var(--accent)] hover:bg-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><FacebookIcon /></a><a href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="WhatsApp da Ollits" className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white transition hover:border-green-500 hover:bg-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><WhatsAppMark size={20} /></a><span className="text-xs font-bold text-white/60">@ollitsskateshop</span></nav></div><div className="text-left md:text-right"><p className="eyebrow text-white/45">Feito para a rua.</p><p className="mt-3 text-[10px] uppercase tracking-widest text-white/45">© 2026 Ollits Skate Shop</p></div></div>
      <div className="flex flex-wrap gap-2 border-t border-white/15 pt-5 text-[10px] font-black uppercase tracking-[.1em] text-white/70"><span className="border border-white/30 bg-white/5 px-4 py-3">✓ Pagamento protegido</span><span className="border border-white/30 bg-white/5 px-4 py-3">✓ Pix disponível</span><span className="border border-white/30 bg-white/5 px-4 py-3">✓ Compra segura</span><span className="border border-white/30 bg-white/5 px-4 py-3">CNPJ: 20.920.528/0001-96</span><span className="security-seal" aria-label="Site seguro com SSL e HTTPS ativo"><span className="security-seal-mark" aria-hidden="true">✓</span><span><strong>Site seguro</strong><small>SSL · HTTPS ativo</small></span></span></div>
    </div></div>
  </footer>;
}
