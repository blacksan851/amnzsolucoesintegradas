import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminClient from '@/components/AdminClient';
import { verifySessionToken } from '@/lib/auth';
import { ADMIN_SESSION_COOKIE } from '@/lib/firebase-server';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Dashboard Administrativo — AMN Soluções Integradas, LDA',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const claims = raw ? verifySessionToken(decodeURIComponent(raw)) : null;

  if (!claims || (claims.role !== 'ADMIN' && claims.role !== 'EDITOR')) {
    redirect('/admin/login');
  }

  return <AdminClient />;
}
