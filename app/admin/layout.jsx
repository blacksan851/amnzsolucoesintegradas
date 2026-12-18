import FirebaseErrorBoundary from '@/components/FirebaseErrorBoundary';
import { AdminAuthProvider } from '@/components/AdminAuthProvider';

export const metadata = {
  title: 'Painel Administrativo — AMN Soluções Integradas, LDA',
  description: 'Área reservada de administração e gestão de conteúdos.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }) {
  return (
    <FirebaseErrorBoundary>
      <AdminAuthProvider>{children}</AdminAuthProvider>
    </FirebaseErrorBoundary>
  );
}
