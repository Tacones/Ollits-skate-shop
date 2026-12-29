'use client';

import { useEffect, useState } from 'react';
import { AdminLogin, AdminLogoutButton, useAdminSession } from '@/components/admin-login';

type Customer = { email: string; name: string | null; lastSeenAt: string; createdAt: string };

export default function AdminClientesPage() {
  const { state, markAuthenticated } = useAdminSession();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { if (state === 'authenticated') fetch('/api/admin/customers').then(async (r) => { const d = await r.json() as { customers?: Customer[]; error?: string }; if (!r.ok) throw new Error(d.error || 'Não foi possível carregar.'); setCustomers(d.customers || []); }).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Não foi possível carregar.')); }, [state]);
  if (state === 'loading') return <main className="container-ollits py-20"><p>Carregando...</p></main>;
  if (state !== 'authenticated') return <AdminLogin blocked={state === 'blocked'} onSuccess={markAuthenticated} />;
  return <main className="container-ollits py-14 md:py-24"><p className="eyebrow text-[var(--accent)]">Painel privado</p><div className="flex flex-wrap items-start justify-between gap-4"><h1 className="display mt-3 text-6xl uppercase leading-[.8]">Clientes<br />Google.</h1><AdminLogoutButton /></div>{error ? <p className="mt-8 text-sm font-semibold text-[var(--accent)]">{error}</p> : <div className="mt-10 overflow-x-auto border border-black bg-white"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-black bg-black text-[10px] uppercase tracking-widest text-white"><tr><th className="p-4">Cliente</th><th className="p-4">E-mail</th><th className="p-4">Último acesso</th><th className="p-4">Cadastro</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.email} className="border-b border-black/10"><td className="p-4 font-bold">{customer.name || 'Sem nome'}</td><td className="p-4">{customer.email}</td><td className="p-4">{new Date(customer.lastSeenAt).toLocaleString('pt-BR')}</td><td className="p-4">{new Date(customer.createdAt).toLocaleDateString('pt-BR')}</td></tr>)}{!customers.length && <tr><td colSpan={4} className="p-6 text-black/55">Nenhum cliente Google registrado ainda.</td></tr>}</tbody></table></div>}</main>;
}
