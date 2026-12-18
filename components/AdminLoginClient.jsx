'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { AlertCircle, ExternalLink, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from './AdminAuthProvider';

export default function AdminLoginClient() {
  const router = useRouter();
  const { authReady, authorizedUser, authError, signingIn, signInAdmin } = useAdminAuth();

  useEffect(() => {
    if (authReady && authorizedUser) {
      router.replace('/admin/dashboard');
    }
  }, [authReady, authorizedUser, router]);

  async function handleLoginClick() {
    const user = await signInAdmin();
    if (user) {
      router.replace('/admin/dashboard');
    }
  }

  return (
    <div className="min-h-screen bg-cinza-escuro flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-xl shadow-lg flex flex-col gap-gutter-lg"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded bg-verde-principal flex items-center justify-center shrink-0">
              <span className="font-display font-bold text-lg text-branco">A</span>
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-light-on-surface leading-none">
                AMN Admin
              </h1>
              <p className="font-label text-label-sm text-light-primary mt-1">
                Área Reservada · /admin/login
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="font-label text-label-sm text-light-primary hover:underline inline-flex items-center gap-1"
          >
            <span>Website Público</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 text-light-primary font-label text-label-sm uppercase tracking-wider">
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>Acesso Protegido por Firebase Auth</span>
          </div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Autenticação Administrativa
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Apenas administradores e editores autorizados podem aceder ao painel de gestão institucional da AMN Soluções Integradas, LDA.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="rounded bg-light-error-container text-light-on-error-container px-4 py-3 text-body-md flex items-start gap-2.5"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <div className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={handleLoginClick}
            disabled={!authReady || signingIn}
            className="w-full py-3.5 px-4 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 shadow-sm"
          >
            {!authReady || signingIn ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>A validar credenciais...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span>Entrar com Conta Google Autorizada</span>
              </>
            )}
          </button>

          <p className="font-body text-xs text-light-on-surface-variant text-center pt-1">
            Sessão protegida com validação de token no servidor e regras RBAC no Cloud Firestore.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
