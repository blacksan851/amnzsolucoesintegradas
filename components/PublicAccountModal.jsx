'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { usePublicAuth } from './PublicAuthProvider';

export default function PublicAccountModal() {
  const publicAuth = usePublicAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!publicAuth) return null;

  const {
    accountModalOpen,
    modalTab,
    setModalTab,
    busy,
    authError,
    setAuthError,
    closeAccountModal,
    signInGoogle,
    signInEmail,
    registerEmail,
  } = publicAuth;

  async function handleSubmit(e) {
    e.preventDefault();
    if (modalTab === 'register') {
      await registerEmail({ name, email, password });
    } else {
      await signInEmail(email, password);
    }
  }

  return (
    <AnimatePresence>
      {accountModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-cinza-escuro/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-account-modal-title"
          onClick={closeAccountModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-light-surface rounded-md border border-light-outline-variant/50 shadow-xl p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                  Conta de Visitante · Opcional
                </p>
                <h2
                  id="public-account-modal-title"
                  className="font-headline text-title-lg text-light-on-surface mt-1"
                >
                  {modalTab === 'register' ? 'Criar Conta no Portal' : 'Iniciar Sessão'}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Guarde o seu perfil e foto Google enquanto navega normalmente pelo nosso website.
                </p>
              </div>
              <button
                type="button"
                onClick={closeAccountModal}
                aria-label="Fechar janela de conta"
                className="p-1.5 rounded border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded bg-light-surface-container-low border border-light-outline-variant/50">
              <button
                type="button"
                onClick={() => {
                  setModalTab('login');
                  setAuthError('');
                }}
                className={`py-2 px-3 rounded font-label text-label-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  modalTab === 'login'
                    ? 'bg-light-primary text-light-on-primary shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Entrar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalTab('register');
                  setAuthError('');
                }}
                className={`py-2 px-3 rounded font-label text-label-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  modalTab === 'register'
                    ? 'bg-light-primary text-light-on-primary shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Criar Conta</span>
              </button>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded bg-light-error-container text-light-on-error-container px-3.5 py-2.5 text-body-md flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={signInGoogle}
              disabled={busy}
              className="w-full py-2.5 px-4 rounded border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low text-light-on-surface font-label text-label-lg inline-flex items-center justify-center gap-2.5 cursor-pointer transition-colors disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin text-light-primary" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
              )}
              <span>Continuar com Google (com foto de perfil)</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-light-outline-variant/50" />
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                ou com email
              </span>
              <div className="h-px flex-1 bg-light-outline-variant/50" />
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              {modalTab === 'register' && (
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="public-account-name"
                    className="font-label text-label-sm text-light-on-surface"
                  >
                    Nome completo
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="public-account-name"
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Maria João"
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="public-account-email"
                  className="font-label text-label-sm text-light-on-surface"
                >
                  Endereço de email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="public-account-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="o-seu@email.com"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="public-account-password"
                  className="font-label text-label-sm text-light-on-surface"
                >
                  Palavra-passe
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="public-account-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-xs"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{modalTab === 'register' ? 'Criar Minha Conta' : 'Entrar no Portal'}</span>
              </button>
            </form>

            <p className="font-body text-xs text-light-on-surface-variant text-center">
              O início de sessão é totalmente opcional — pode continuar a navegar pelo site livremente sem conta.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
