import { NextResponse } from 'next/server';
import { isAdminPasswordConfigured, isAdminRequest } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    authenticated: await isAdminRequest(),
    passwordConfigured: isAdminPasswordConfigured(),
  });
}
