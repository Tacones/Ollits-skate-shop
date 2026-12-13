import Image from 'next/image';
import Link from 'next/link';
import { whatsappUrl } from '@/lib/whatsapp';

export function Footer() {
  return <footer className="mt-16 border-t border-black/10 bg-white">
    <div className="border-b border-black/10 bg-[#efede7]"><div className="container-ollits grid gap-8 py-10 text-sm md:grid-cols-4">
      <div><p className="eyebrow">Institucional</p><div className="mt-4 grid gap-2 text-black/65"><Link href="/quem-somos">Quem somos</Link><Link href="/culture">Nossa cultura</Link><Link href="/como-comprar">Como comprar</Link><Link href="/envio">Envio</Link></div></div>
      <div><p className="eyebrow">Ajuda</p><div className="mt-4 grid gap-2 text-black/65"><Link href="/trocas-e-devolucoes">Trocas e devoluções</Link><Link href="/privacidade">Política de privacidade</Link><Link href="/termos-de-uso">Termos de uso</Link><Link href="/carrinho">Minha sacola</Link></div></div>
      <div><p className="eyebrow">Atendimento</p><div className="mt-4 grid gap-2 text-black/65"><a href={whatsappUrl()} target="_blank" rel="noreferrer" className="font-black text-[var(--accent)] underline underline-offset-4">Fale com a Ollits no WhatsApp ↗</a><p>Segunda a sexta · 9h às 18h</p><p>Ajuda rápida para escolher seu setup</p></div></div>
      <div><p className="eyebrow">Pagamento e segurança</p><div className="mt-4 grid gap-2 text-black/65"><p>Pix e Mercado Pago</p><p>Cartão de crédito com checkout protegido</p><p>Ambiente com conexão segura (SSL)</p><div className="security-badge" aria-label="Site seguro com conexão HTTPS"><span className="security-badge-icon" aria-hidden="true">✓</span><span><strong>Site seguro</strong><small>Conexão HTTPS ativa</small></span></div></div></div>
    </div></div>
    <div className="partner-banner-section border-b border-black/10 bg-white py-5"><div className="container-ollits"><p className="eyebrow mb-3">Marcas parceiras</p><div className="partner-banner"><Image src="/marcas-parceiras.jpg" alt="Marcas parceiras da Ollits Skate Shop" width={1493} height={640} sizes="(max-width: 1280px) calc(100vw - 40px), 1280px" /></div></div></div>
    <div className="bg-[#242321] text-white"><div className="container-ollits flex flex-col gap-8 py-12">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end"><div><p className="max-w-sm text-sm text-white/60">Equipamento, estilo e cultura para quem transforma qualquer lugar em uma sessão.</p></div><div className="text-left md:text-right"><p className="eyebrow text-white/45">Feito para a rua.</p><p className="mt-3 text-[10px] uppercase tracking-widest text-white/45">© 2026 Ollits Skate Shop</p></div></div>
      <div className="flex flex-wrap gap-2 border-t border-white/15 pt-5 text-[10px] font-black uppercase tracking-[.1em] text-white/70"><span className="border border-white/30 bg-white/5 px-4 py-3">✓ Pagamento protegido</span><span className="border border-white/30 bg-white/5 px-4 py-3">✓ Pix disponível</span><span className="border border-white/30 bg-white/5 px-4 py-3">✓ Compra segura</span><span className="border border-white/30 bg-white/5 px-4 py-3">CNPJ: 20.920.528/0001-96</span><span className="security-seal" aria-label="Site seguro com SSL e HTTPS ativo"><span className="security-seal-mark" aria-hidden="true">✓</span><span><strong>Site seguro</strong><small>SSL · HTTPS ativo</small></span></span></div>
    </div></div>
  </footer>;
}
