'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function SiteFooter({ company, socials = [] }) {
  const cleanPhone = (company?.phone || '+258 82 395 5970').replace(/\s+/g, '');

  return (
    <footer className="bg-cinza-escuro text-verde-claro border-t border-light-outline/30">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto px-page-margin py-section-sm grid grid-cols-1 md:grid-cols-12 gap-gutter-xl"
      >
        <div className="md:col-span-5 flex flex-col gap-gutter-md">
          <p className="font-headline text-title-lg text-branco">
            AMN SOLUÇÕES INTEGRADAS, LDA.
          </p>
          <p className="font-body text-body-md text-verde-claro max-w-prose">
            &ldquo;Soluções integradas, inovação e eficiência operacional.&rdquo;
          </p>
          <p className="font-body text-body-md text-verde-claro/90 flex items-start gap-gutter-xs">
            <MapPin className="w-[18px] h-[18px] text-verde-secundario shrink-0 mt-0.5" aria-hidden="true" />
            <span>{company?.address || 'Bairro Matola A, Cidade da Matola, Província de Maputo – Moçambique.'}</span>
          </p>
        </div>

        <div className="md:col-span-3 flex flex-col gap-gutter-sm">
          <h4 className="font-label text-label-sm uppercase tracking-wider text-branco">
            Navegação
          </h4>
          <ul className="flex flex-col gap-gutter-xs font-body text-body-md">
            <li>
              <Link href="/#inicio" className="hover:text-branco hover:translate-x-0.5 inline-block transition-all">
                Início
              </Link>
            </li>
            <li>
              <Link href="/#sobre-nos" className="hover:text-branco hover:translate-x-0.5 inline-block transition-all">
                Sobre Nós
              </Link>
            </li>
            <li>
              <Link href="/#servicos" className="hover:text-branco hover:translate-x-0.5 inline-block transition-all">
                Serviços
              </Link>
            </li>
            <li>
              <Link href="/#projectos" className="hover:text-branco hover:translate-x-0.5 inline-block transition-all">
                Projectos
              </Link>
            </li>
            <li>
              <Link href="/contactos" className="hover:text-branco hover:translate-x-0.5 inline-block transition-all">
                Contactos
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 flex flex-col gap-gutter-sm">
          <h4 className="font-label text-label-sm uppercase tracking-wider text-branco">
            Canais Institucionais
          </h4>
          <a
            href={`tel:${cleanPhone}`}
            className="font-body text-body-md text-branco hover:text-verde-claro transition-colors inline-flex items-center gap-gutter-xs tabular-nums"
          >
            <Phone className="w-[18px] h-[18px] text-verde-secundario shrink-0" aria-hidden="true" />
            <span>{company?.phone || '+258 82 395 5970'} (Telefone &amp; WhatsApp)</span>
          </a>
          <a
            href={`mailto:${company?.email || 'geral@amnsolucoesintegradas.com'}`}
            className="font-body text-body-md text-branco hover:text-verde-claro transition-colors inline-flex items-center gap-gutter-xs break-all"
          >
            <Mail className="w-[18px] h-[18px] text-verde-secundario shrink-0" aria-hidden="true" />
            <span>{company?.email || 'geral@amnsolucoesintegradas.com'}</span>
          </a>
          {socials.length > 0 && (
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              {socials.map((soc) => (
                <a
                  key={soc.platform}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-sm text-verde-claro hover:text-branco underline underline-offset-4 transition-colors"
                >
                  {soc.platform}
                </a>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      <div className="border-t border-light-outline/25">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm font-body text-body-md text-verde-claro/80">
          <span>© 2026 AMN Soluções Integradas, LDA. Todos os direitos reservados.</span>
          <span className="font-label text-label-sm">Matola · Maputo · Moçambique</span>
        </div>
      </div>
    </footer>
  );
}
