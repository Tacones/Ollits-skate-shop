'use client';

import { signIn, signOut, useSession } from 'next-auth/react';
import Link from 'next/link';

export default function CadastroPage() {
  const { data: session, status } = useSession();
  const unavailable = !process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED;

  return <main className="container-ollits py-14 md:py-24"><div className="mx-auto max-w-2xl border border-black bg-white p-8 md:p-12"><p className="eyebrow text-[var(--accent)]">Área do cliente</p><h1 className="display mt-3 text-6xl uppercase leading-[.8]">Seu<br />cadastro.</h1>{status === 'loading' ? <p className="mt-8 text-sm text-black/55">Carregando sua sessão...</p> : session?.user ? <div className="mt-8"><p className="text-sm">Você está conectado como <strong>{session.user.email}</strong>.</p><p className="mt-2 text-sm text-black/55">Seu cadastro ajuda a acompanhar pedidos e receber acesso para avaliações verificadas.</p><button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="mt-7 border border-black px-6 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white">Sair da conta</button></div> : <div className="mt-8"><p className="text-sm leading-relaxed text-black/65">Crie sua conta usando o Google. Não armazenamos sua senha; o login é confirmado pelo próprio Google.</p>{unavailable ? <div className="mt-7 border border-dashed border-black/25 p-5"><p className="text-sm font-bold">Cadastro Google em configuração.</p><p className="mt-2 text-xs leading-relaxed text-black/55">O administrador precisa concluir as credenciais OAuth na Vercel antes de liberar o botão de cadastro.</p></div> : <button type="button" onClick={() => signIn('google', { callbackUrl: '/' })} className="mt-7 w-full bg-black px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white hover:bg-[var(--accent)]">Continuar com Google</button>}<p className="mt-6 text-xs leading-relaxed text-black/45">Ao continuar, você concorda com nossa <Link href="/privacidade" className="underline">Política de Privacidade</Link>.</p></div>}</div></main>;
}
