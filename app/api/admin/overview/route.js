import { NextResponse } from 'next/server';
import { getAdminOverview } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const overview = await getAdminOverview(auth.user, auth.idToken);
    return NextResponse.json({ ...overview, currentUser: auth.user });
  } catch (err) {
    console.error('Admin overview error:', err);
    return NextResponse.json(
      { error: 'Não foi possível carregar os dados do painel.' },
      { status: 500 }
    );
  }
}
