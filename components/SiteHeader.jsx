'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Edit3,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { usePublicAuth } from './PublicAuthProvider';

export default function SiteHeader() {
  const pathname = usePathname();
  const publicAuth = usePublicAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [failedPhotoUrl, setFailedPhotoUrl] = useState('');
  const dropdownRef = useRef(null);

  const user = publicAuth?.user || null;

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
        setEditingName(false);
      }
    }
    if (profileMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [profileMenuOpen]);

  const isContacts = pathname === '/contactos';
  const isHome = pathname === '/';

  const navItems = [
    { href: '/#inicio', label: 'Início', active: isHome },
    { href: '/#sobre-nos', label: 'Sobre Nós', active: false },
    { href: '/#servicos', label: 'Serviços', active: false },
    { href: '/#projectos', label: 'Projectos', active: false },
    { href: '/contactos', label: 'Contactos', active: isContacts },
  ];

  const firstName = user?.displayName?.split(' ')[0] || 'Perfil';
  const initials = (user?.displayName || user?.email || 'U').slice(0, 1).toUpperCase();
  const showPhoto = Boolean(user?.photoURL && user.photoURL !== failedPhotoUrl);

  async function handleSaveName(e) {
    e.preventDefault();
    if (!publicAuth?.updateProfileName) return;
    const ok = await publicAuth.updateProfileName(nameDraft);
    if (ok) {
      setEditingName(false);
    }
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/40"
    >
      <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="group flex items-center gap-gutter-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="w-10 h-10 rounded bg-verde-principal flex items-center justify-center shrink-0 transition-colors group-hover:bg-light-secondary"
          >
            <span className="font-display font-bold text-lg text-branco tracking-tight leading-none">
              A
            </span>
          </motion.div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-light-on-surface tracking-tight leading-none whitespace-nowrap">
              AMN
            </span>
            <span className="font-label text-label-sm text-light-primary tracking-wider uppercase leading-none mt-1 whitespace-nowrap">
              Soluções Integradas
            </span>
          </div>
        </Link>

        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative font-label text-label-lg py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                item.active
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {publicAuth && (
            <div className="relative hidden sm:block" ref={dropdownRef}>
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-expanded={profileMenuOpen}
                    aria-label="Abrir perfil da conta"
                    className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded border border-light-outline-variant/80 bg-light-surface hover:border-light-primary text-light-on-surface transition-colors cursor-pointer"
                  >
                    {showPhoto ? (
                      <Image
                        src={user.photoURL}
                        alt={user.displayName || 'Foto de perfil'}
                        width={28}
                        height={28}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedPhotoUrl(user.photoURL)}
                        className="w-7 h-7 rounded object-cover border border-light-outline-variant/40 shrink-0"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                    )}
                    <span className="font-label text-label-sm max-w-[110px] truncate">
                      {firstName}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
                  </button>

                  <AnimatePresence>
                    {profileMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-72 bg-light-surface rounded-md border border-light-outline-variant/60 shadow-lg p-4 flex flex-col gap-3 z-50"
                      >
                        <div className="flex items-center gap-3 pb-3 border-b border-light-outline-variant/40">
                          {showPhoto ? (
                            <Image
                              src={user.photoURL}
                              alt={user.displayName || 'Foto Google'}
                              width={48}
                              height={48}
                              referrerPolicy="no-referrer"
                              onError={() => setFailedPhotoUrl(user.photoURL)}
                              className="w-12 h-12 rounded-md object-cover border border-light-outline-variant/50 shrink-0"
                            />
                          ) : (
                            <span className="w-12 h-12 rounded-md bg-verde-principal text-branco font-headline text-title-md inline-flex items-center justify-center shrink-0">
                              {initials}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="font-headline text-title-md text-light-on-surface truncate leading-tight">
                              {user.displayName || 'Visitante'}
                            </p>
                            <p className="font-body text-xs text-light-on-surface-variant truncate mt-0.5">
                              {user.email}
                            </p>
                            <span className="inline-block mt-1 font-label text-label-sm text-light-primary">
                              {user.provider === 'google' ? 'Conta Google ligada' : 'Conta de Visitante'}
                            </span>
                          </div>
                        </div>

                        {editingName ? (
                          <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
                            <input
                              type="text"
                              required
                              minLength={2}
                              value={nameDraft}
                              onChange={(e) => setNameDraft(e.target.value)}
                              placeholder="Novo nome"
                              className="flex-1 min-w-0 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                            />
                            <button
                              type="submit"
                              disabled={publicAuth.busy}
                              aria-label="Guardar nome"
                              className="p-1.5 rounded bg-light-primary text-light-on-primary cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setNameDraft(user.displayName || '');
                              setEditingName(true);
                            }}
                            className="w-full px-2.5 py-1.5 rounded text-left font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-2 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                            <span>Editar nome de perfil</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={async () => {
                            setProfileMenuOpen(false);
                            await publicAuth.signOutMember();
                          }}
                          className="w-full px-2.5 py-1.5 rounded text-left font-label text-label-sm text-light-error hover:bg-light-error-container/50 inline-flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" aria-hidden="true" />
                          <span>Terminar Sessão</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => publicAuth.openAccountModal('login')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant/80 bg-light-surface hover:border-light-primary text-light-on-surface font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <User className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  <span>Entrar</span>
                </button>
              )}
            </div>
          )}

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="hidden sm:block">
            <Link
              href="/contactos#formulario-orcamento"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde-secundario transition-colors duration-150 shadow-sm whitespace-nowrap shrink-0"
            >
              Solicitar Orçamento
            </Link>
          </motion.div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden border-t border-light-outline-variant/40 bg-light-surface px-page-margin"
          >
            <nav aria-label="Navegação mobile" className="flex flex-col gap-gutter-md py-gutter-lg">
              {navItems.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.2 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block font-label text-label-lg py-1 ${
                      item.active ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}

              {publicAuth && (
                <div className="pt-2 border-t border-light-outline-variant/40">
                  {user ? (
                    <div className="flex items-center justify-between gap-3 py-1">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {showPhoto ? (
                          <Image
                            src={user.photoURL}
                            alt={user.displayName || 'Foto Google'}
                            width={36}
                            height={36}
                            referrerPolicy="no-referrer"
                            onError={() => setFailedPhotoUrl(user.photoURL)}
                            className="w-9 h-9 rounded object-cover border border-light-outline-variant/50 shrink-0"
                          />
                        ) : (
                          <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center justify-center shrink-0">
                            {initials}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-label text-label-sm text-light-on-surface truncate">
                            {user.displayName}
                          </p>
                          <p className="font-body text-xs text-light-on-surface-variant truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          setMobileOpen(false);
                          await publicAuth.signOutMember();
                        }}
                        className="px-2.5 py-1.5 rounded border border-light-outline-variant text-light-error font-label text-label-sm cursor-pointer shrink-0"
                      >
                        Sair
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        publicAuth.openAccountModal('login');
                      }}
                      className="w-full py-2.5 px-4 rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <User className="w-4 h-4 text-light-primary" aria-hidden="true" />
                      <span>Entrar ou Criar Conta</span>
                    </button>
                  )}
                </div>
              )}

              <Link
                href="/contactos#formulario-orcamento"
                onClick={() => setMobileOpen(false)}
                className="mt-gutter-sm inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Solicitar Orçamento
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
