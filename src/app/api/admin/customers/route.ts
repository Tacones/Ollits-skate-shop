import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { listCustomers } from '@/lib/customers';

export const runtime = 'nodejs';

export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 });
  try { return NextResponse.json({ customers: await listCustomers() }); } catch (error) { const configured = !(error instanceof Error && error.message === 'CUSTOMERS_DATABASE_NOT_CONFIGURED'); return NextResponse.json({ error: configured ? 'Não foi possível carregar os clientes.' : 'Banco de clientes ainda não configurado.' }, { status: configured ? 500 : 503 }); }
}
