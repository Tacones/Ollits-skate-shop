import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { listCustomers } from '@/lib/customers';

export const runtime = 'nodejs';

export async function GET() {
  const session = await getServerSession(authOptions);
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!session?.user?.email || !adminEmail || session.user.email.toLowerCase() !== adminEmail) return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 });
  try { return NextResponse.json({ customers: await listCustomers() }); } catch (error) { const configured = !(error instanceof Error && error.message === 'CUSTOMERS_DATABASE_NOT_CONFIGURED'); return NextResponse.json({ error: configured ? 'Não foi possível carregar os clientes.' : 'Banco de clientes ainda não configurado.' }, { status: configured ? 500 : 503 }); }
}
