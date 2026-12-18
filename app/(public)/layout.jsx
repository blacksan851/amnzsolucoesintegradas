import { PublicAuthProvider } from '@/components/PublicAuthProvider';
import PublicAccountModal from '@/components/PublicAccountModal';

export default function PublicLayout({ children }) {
  return (
    <PublicAuthProvider>
      <div className="min-h-screen flex flex-col">
        {children}
        <PublicAccountModal />
      </div>
    </PublicAuthProvider>
  );
}
