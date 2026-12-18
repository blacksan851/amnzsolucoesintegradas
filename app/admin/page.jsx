import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifySessionToken } from '@/lib/auth';
import { ADMIN_SESSION_COOKIE } from '@/lib/firebase-server';

export const dynamic = 'force-dynamic';

export default async function AdminEntryPage() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const claims = raw ? verifySessionToken(decodeURIComponent(raw)) : null;

  if (claims && (claims.role === 'ADMIN' || claims.role === 'EDITOR')) {
    redirect('/admin/dashboard');
  }

  redirect('/admin/login');
}
