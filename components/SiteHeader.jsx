'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isContacts = pathname === '/contactos';
  const isHome = pathname === '/';

  const navItems = [
    { href: '/#inicio', label: 'Início', active: isHome },
    { href: '/#sobre-nos', label: 'Sobre Nós', active: false },
    { href: '/#servicos', label: 'Serviços', active: false },
    { href: '/#projectos', label: 'Projectos', active: false },
    { href: '/contactos', label: 'Contactos', active: isContacts },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/40"
    >
      <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-8">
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

        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-8">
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

        <div className="flex items-center gap-gutter-md shrink-0">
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
