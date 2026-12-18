import { NextResponse } from 'next/server';
import { getAdminOverview } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';

export async function GET(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const overview = await getAdminOverview(auth.user, auth.idToken);
    return NextResponse.json({ messages: overview.messages });
  } catch (err) {
    console.error('Messages list error:', err);
    return NextResponse.json({ error: 'Erro ao carregar mensagens.' }, { status: 500 });
  }
}
