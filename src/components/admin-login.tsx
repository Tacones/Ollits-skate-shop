'use client';

import { useEffect, useState } from 'react';

type SessionState = 'loading' | 'authenticated' | 'login' | 'blocked';

/** Verifica a sessão do admin; mostra login por senha quando necessário. */
export function useAdminSession() {
  const [state, setState] = useState<SessionState>('loading');
  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(async (r) => r.json() as Promise<{ authenticated?: boolean; passwordConfigured?: boolean }>)
      .then((data) => setState(data.authenticated ? 'authenticated' : data.passwordConfigured ? 'login' : 'blocked'))
      .catch(() => setState('login'));
  }, []);
  return { state, markAuthenticated: () => setState('authenticated') };
}

export async function adminLogout() {
  await fetch('/api/admin/login', { method: 'DELETE' }).catch(() => undefined);
  window.location.reload();
}

export function AdminLogoutButton() {
  return (
    <button
      type="button"
      onClick={adminLogout}
      className="min-h-11 border border-black bg-white px-4 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white"
    >
      Sair
    </button>
  );
}

export function AdminLogin({ blocked, onSuccess }: { blocked?: boolean; onSuccess: () => void }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(''); setSending(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Não foi possível entrar.');
      onSuccess();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar.');
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="container-ollits py-14 md:py-24">
      <div className="mx-auto w-full max-w-md border border-black bg-white p-6 shadow-[8px_8px_0_#171614] sm:p-8">
        <p className="eyebrow text-[var(--accent)]">Painel privado</p>
        <h1 className="display mt-3 text-5xl uppercase leading-[.85]">Admin<br />Ollits.</h1>
        {blocked ? (
          <p role="alert" className="mt-6 text-sm font-semibold leading-relaxed text-[var(--accent)]">
            Painel bloqueado: crie a variável <strong>ADMIN_PASSWORD</strong> na Vercel
            (Settings → Environment Variables → Production) com uma senha forte e faça um novo
            deploy. Depois volte aqui e entre com essa senha.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 grid gap-4">
            <label className="grid gap-2 text-[10px] font-black uppercase tracking-widest">
              Senha do administrador
              <span className="flex border border-black">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="min-h-12 w-full min-w-0 px-3 text-base font-normal normal-case tracking-normal outline-none"
                  placeholder="Digite a senha"
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-pressed={show}
                  className="min-h-12 shrink-0 border-l border-black px-3 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white"
                >
                  {show ? 'Ocultar' : 'Mostrar'}
                </button>
              </span>
            </label>
            {error && <p role="alert" className="text-sm font-semibold text-[var(--accent)]">{error}</p>}
            <button
              type="submit"
              disabled={sending || !password}
              className="btn-primary min-h-12 px-4 text-xs font-black uppercase tracking-widest disabled:opacity-50"
            >
              {sending ? 'Entrando...' : 'Entrar no painel'}
            </button>
            <p className="text-xs leading-relaxed text-black/55">
              Área restrita da loja: pedidos, dados de entrega dos clientes e rastreio.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
