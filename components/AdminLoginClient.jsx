'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ExternalLink,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAdminAuth } from './AdminAuthProvider';

export default function AdminLoginClient() {
  const router = useRouter();
  const {
    authReady,
    authorizedUser,
    authError,
    signingIn,
    credentialStatus,
    signInAdmin,
    signInWithCompanyCredentials,
    claimCompanyPassword,
    setAuthError,
  } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupMode, setSetupMode] = useState(false);

  useEffect(() => {
    if (authReady && authorizedUser) {
      router.replace('/admin/dashboard');
    }
  }, [authReady, authorizedUser, router]);

  async function handleGoogleLoginClick() {
    const user = await signInAdmin();
    if (user) {
      router.replace('/admin/dashboard');
    }
  }

  async function handleCredentialsSubmit(e) {
    e.preventDefault();
    const res = setupMode
      ? await claimCompanyPassword(email, password)
      : await signInWithCompanyCredentials(email, password);

    if (res?.ok && res.user) {
      router.replace('/admin/dashboard');
    } else if (res?.code === 'NOT_CONFIGURED') {
      setSetupMode(true);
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

        <div className="flex flex-col gap-1.5">
          <div className="inline-flex items-center gap-2 text-light-primary font-label text-label-sm uppercase tracking-wider">
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>Acesso Exclusivo da Administração</span>
          </div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Autenticação Administrativa
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Contas públicas de visitantes não possuem acesso a este painel. Entre com as credenciais institucionais ou com a conta Google autorizada.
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

        <form onSubmit={handleCredentialsSubmit} className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface uppercase tracking-wider">
              {setupMode ? 'Definir Senha Inicial da Empresa' : 'Credenciais da Empresa'}
            </span>
            {!credentialStatus.configured && (
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setSetupMode((prev) => !prev);
                }}
                className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
              >
                {setupMode ? 'Já tenho senha definida' : 'Primeiro acesso? Definir senha'}
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-company-email" className="font-label text-label-sm text-light-on-surface">
              Email da Empresa
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-company-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@empresa.com"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-company-password" className="font-label text-label-sm text-light-on-surface">
              {setupMode ? 'Definir Senha Administrativa' : 'Senha Administrativa'}
            </label>
            <div className="relative">
              <KeyRound
                className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-company-password"
                type="password"
                required
                minLength={6}
                autoComplete={setupMode ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!authReady || signingIn}
            className="mt-1 w-full py-3 px-4 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm"
          >
            {signingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {setupMode ? 'Guardar Senha e Entrar no Painel' : 'Entrar com Email da Empresa'}
            </span>
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-light-outline-variant/50" />
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            ou via Google autorizado
          </span>
          <div className="h-px flex-1 bg-light-outline-variant/50" />
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={handleGoogleLoginClick}
            disabled={!authReady || signingIn}
            className="w-full py-3 px-4 rounded border border-light-primary text-light-primary bg-light-surface hover:bg-light-primary-container/40 font-label text-label-lg transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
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
            Validação de credenciais executada exclusivamente no servidor com sessão HttpOnly segura e regras RBAC no Cloud Firestore.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
