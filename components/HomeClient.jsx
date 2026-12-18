'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Eye,
  FolderOpen,
  Layers,
  LayoutGrid,
  MapPin,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import ServiceIcon from './ServiceIcon';
import { COMPETITIVE_ADVANTAGES } from '@/lib/defaults';

const EASE_OUT = [0.16, 1, 0.3, 1];

function MediaImage({ src, alt, className, fallbackTitle }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-cinza-escuro via-verde-principal/80 to-cinza-escuro flex flex-col items-center justify-center p-6 text-center text-verde-claro`}
      >
        <Building2 className="w-10 h-10 mb-2 opacity-80" aria-hidden="true" />
        <span className="font-label text-label-sm">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function HomeClient({ initialData }) {
  const { company, services = [], projects = [], media, socials } = initialData;
  const [filter, setFilter] = useState('all');

  const mediaMap = Object.fromEntries((media || []).map((m) => [m.slot, m]));
  const heroMedia = mediaMap.hero || {
    url: '/images/hero_corporate_africa.jpg',
    alt: 'Sede corporativa moderna da AMN Soluções Integradas em ambiente empresarial',
  };
  const aboutMedia = mediaMap.about || {
    url: '/images/about_institutional.jpg',
    alt: 'Equipa executiva da AMN Soluções Integradas em reunião de coordenação de projectos',
  };
  const commitmentMedia = mediaMap.commitment || {
    url: '/images/logistics_industrial.jpg',
    alt: 'Operações logísticas e industriais integradas em Moçambique',
  };

  const featuredServices = services.filter((s) => s.featured);
  const gridServices = services.filter((s) => !s.featured);
  const filteredServices =
    filter === 'all'
      ? gridServices
      : gridServices.filter((s) => s.filterGroup === filter);

  const heroStats = [
    {
      icon: LayoutGrid,
      title: `${String(services.length).padStart(2, '0')} Áreas`,
      subtitle: 'Actuação Estratégica',
    },
    {
      icon: Layers,
      title: 'End-to-End',
      subtitle: 'Soluções Completas',
    },
    {
      icon: ShieldCheck,
      title: 'Conformidade',
      subtitle: 'Rigor Legal e Fiscal',
    },
    {
      icon: MapPin,
      title: 'Matola · Maputo',
      subtitle: 'Moçambique e Região',
    },
  ];

  return (
    <>
      <SiteHeader />

      <main className="flex-1 overflow-x-clip">
        {/* HERO SECTION PREMIUM (GRELHA EXECUTIVA) */}
        <section id="inicio" className="bg-cinza-escuro text-branco">
          <div className="max-w-7xl mx-auto px-page-margin pt-section-sm pb-gutter-xl lg:pt-16 lg:pb-gutter-xl flex flex-col items-center text-center gap-gutter-lg">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="font-label text-label-sm uppercase tracking-widest text-verde-claro"
            >
              {company.heroBadge}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT }}
              className="font-display text-display-lg-mobile lg:text-display-lg text-branco text-balance max-w-4xl"
            >
              CONSTRUÍMOS SOLUÇÕES.{' '}
              <span className="text-verde-claro">CRIAMOS OPORTUNIDADES.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT }}
              className="font-body text-body-lg text-verde-claro max-w-2xl text-pretty"
            >
              {company.heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18, ease: EASE_OUT }}
              className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs"
            >
              <motion.a
                href="#servicos"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-verde-principal text-branco font-label text-label-lg hover:bg-light-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde-claro transition-colors duration-150 shadow-md whitespace-nowrap"
              >
                <span>Conheça os nossos serviços</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </motion.a>

              <motion.div whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/contactos"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded border border-verde-claro/60 bg-cinza-escuro/80 text-branco font-label text-label-lg hover:bg-verde-claro hover:text-light-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde-claro transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Entre em contacto</span>
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT }}
              className="w-full rounded-lg overflow-hidden shadow-lg border border-verde-secundario/30 mt-gutter-sm group"
            >
              <MediaImage
                src={heroMedia.url}
                alt={heroMedia.alt}
                className="w-full h-[260px] lg:h-[380px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                fallbackTitle="AMN Soluções Integradas · Sede Corporativa"
              />
            </motion.div>
          </div>

          {/* Barra de Indicadores Institucionais */}
          <div className="bg-verde-principal border-t border-verde-secundario/30">
            <div className="max-w-7xl mx-auto px-page-margin py-gutter-lg grid grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
              {heroStats.map((stat, idx) => {
                const StatIcon = stat.icon;
                return (
                  <motion.div
                    key={stat.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.06, ease: EASE_OUT }}
                    className="flex items-center gap-gutter-md"
                  >
                    <span className="w-10 h-10 rounded bg-cinza-escuro/40 text-branco inline-flex items-center justify-center shrink-0">
                      <StatIcon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-headline text-title-md text-branco tabular-nums">
                        {stat.title}
                      </p>
                      <p className="font-body text-body-md text-branco/90">
                        {stat.subtitle}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SOBRE A EMPRESA & MISSÃO, VISÃO E VALORES */}
        <section
          id="sobre-nos"
          className="bg-light-surface-container-low py-section-sm lg:py-section-lg border-b border-light-outline-variant/30"
        >
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-section-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, ease: EASE_OUT }}
                className="lg:col-span-5"
              >
                <div className="rounded-lg overflow-hidden shadow-md border border-light-outline-variant/40 border-b-4 border-b-verde-principal bg-light-surface group">
                  <MediaImage
                    src={aboutMedia.url}
                    alt={aboutMedia.alt}
                    className="w-full h-[340px] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    fallbackTitle="Equipa Executiva AMN"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: 0.06, ease: EASE_OUT }}
                className="lg:col-span-7 flex flex-col gap-gutter-md"
              >
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                  Apresentação Institucional
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                  {company.aboutTitle || 'QUEM SOMOS'}
                </h2>
                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {company.aboutText1}
                </p>
                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {company.aboutText2}
                </p>
                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs text-label-sm font-label text-light-on-surface-variant">
                  <span className="inline-flex items-center gap-gutter-xs">
                    <Building2 className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    Sociedade por Quotas (LDA)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-gutter-xs">
                    <MapPin className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    Matola A, Província de Maputo
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Missão, Visão e Valores */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
              <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.42, delay: 0, ease: EASE_OUT }}
                whileHover={{ y: -4 }}
                className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-verde-principal p-gutter-lg shadow-sm hover:shadow-md transition-shadow flex flex-col gap-gutter-md h-full"
              >
                <div className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
                  <Target className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  MISSÃO
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {company.mission}
                </p>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.42, delay: 0.08, ease: EASE_OUT }}
                whileHover={{ y: -4 }}
                className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-verde-secundario p-gutter-lg shadow-sm hover:shadow-md transition-shadow flex flex-col gap-gutter-md h-full"
              >
                <div className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
                  <Eye className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  VISÃO
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {company.vision}
                </p>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.42, delay: 0.16, ease: EASE_OUT }}
                whileHover={{ y: -4 }}
                className="bg-cinza-escuro text-branco rounded-md border-t-4 border-t-verde-secundario p-gutter-lg shadow-sm hover:shadow-md transition-shadow flex flex-col gap-gutter-md h-full"
              >
                <div className="w-11 h-11 rounded bg-verde-principal text-branco inline-flex items-center justify-center">
                  <Award className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-title-lg text-branco">VALORES</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm font-body text-body-md text-verde-claro">
                  {(company.values || []).map((val) => (
                    <li key={val} className="flex items-center gap-gutter-xs min-w-0">
                      <CheckCircle2
                        className="w-4 h-4 text-verde-secundario shrink-0"
                        aria-hidden="true"
                      />
                      <span>{val}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            </div>
          </div>
        </section>

        {/* ÁREAS DE ACTUAÇÃO E SERVIÇOS (DINÂMICO VIA ADMIN) */}
        <section
          id="servicos"
          className="bg-light-surface py-section-sm lg:py-section-lg border-b border-light-outline-variant/30"
        >
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.42, ease: EASE_OUT }}
                className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-gutter-md"
              >
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                  Capacidade Multidisciplinar
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                  Áreas de Actuação e Serviços
                </h2>
                <p className="font-body text-body-lg text-light-on-surface-variant">
                  {services.length === 0
                    ? 'Soluções empresariais e operacionais integradas para responder com agilidade e rigor técnico às exigências de cada sector.'
                    : services.length === 1
                      ? '1 unidade operacional integrada para responder com agilidade e rigor técnico às exigências do sector.'
                      : `${services.length} unidades operacionais integradas para responder com agilidade e rigor técnico às exigências de cada sector.`}
                </p>

                <div
                  className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs"
                  role="tablist"
                  aria-label="Filtrar áreas de actuação"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filter === 'all'}
                    onClick={() => setFilter('all')}
                    className={`px-3.5 py-2 rounded font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === 'all'
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary'
                    }`}
                  >
                    Todas ({services.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filter === 'comercio'}
                    onClick={() => setFilter('comercio')}
                    className={`px-3.5 py-2 rounded font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === 'comercio'
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary'
                    }`}
                  >
                    Comércio &amp; Indústria
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filter === 'operacoes'}
                    onClick={() => setFilter('operacoes')}
                    className={`px-3.5 py-2 rounded font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === 'operacoes'
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary'
                    }`}
                  >
                    Logística &amp; Projectos
                  </button>
                </div>
              </motion.div>

              <div className="lg:col-span-8">
                {filteredServices.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-low p-section-sm text-center flex flex-col items-center gap-gutter-md"
                  >
                    <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
                      <Wrench className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <div className="max-w-md flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-title-lg text-light-on-surface">
                        {services.length === 0
                          ? 'Portfólio de serviços em actualização'
                          : 'Nenhum serviço nesta categoria'}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {services.length === 0
                          ? 'Entre em contacto com a nossa equipa técnica para conhecer todas as soluções disponíveis.'
                          : 'Seleccione outra categoria acima ou contacte a nossa equipa para pedidos personalizados.'}
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    layout
                    className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredServices.map((srv, idx) => (
                        <motion.article
                          layout
                          key={srv.id}
                          initial={{ opacity: 0, y: 18 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          viewport={{ once: true, amount: 0.08 }}
                          transition={{
                            duration: 0.35,
                            delay: Math.min(idx * 0.05, 0.25),
                            ease: EASE_OUT,
                          }}
                          whileHover={{ y: -4 }}
                          className={`group bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 ${
                            srv.accentTone === 'secondary'
                              ? 'border-t-verde-secundario'
                              : srv.accentTone === 'dark'
                                ? 'border-t-cinza-escuro'
                                : 'border-t-verde-principal'
                          } p-gutter-lg shadow-sm hover:shadow-md transition-shadow duration-150 flex flex-col justify-between gap-gutter-md h-full`}
                        >
                          <div className="flex flex-col gap-gutter-md">
                            <header className="flex items-start justify-between gap-gutter-md">
                              <div>
                                <span className="font-label text-label-sm text-light-primary tracking-wider">
                                  {srv.code} · {srv.categoryTag}
                                </span>
                                <h3 className="font-headline text-title-lg text-light-on-surface mt-0.5">
                                  {srv.title}
                                </h3>
                              </div>
                              <span className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                                <ServiceIcon name={srv.icon} className="w-[22px] h-[22px]" />
                              </span>
                            </header>

                            {srv.description && (
                              <p className="font-body text-body-md text-light-on-surface-variant">
                                {srv.description}
                              </p>
                            )}

                            <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
                              {(srv.items || []).map((line) => (
                                <li key={line}>• {line}</li>
                              ))}
                            </ul>
                          </div>

                          <Link
                            href={`/contactos?servico=${encodeURIComponent(srv.title)}#formulario-orcamento`}
                            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary pt-gutter-sm border-t border-light-outline-variant/30 hover:text-light-secondary group/link"
                          >
                            <span>Solicitar proposta</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-150 group-hover/link:translate-x-1"
                              aria-hidden="true"
                            />
                          </Link>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Destaque Horizontal (Serviços em Destaque) */}
            {featuredServices.map((feat, idx) => (
              <motion.article
                key={feat.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.42, delay: idx * 0.06, ease: EASE_OUT }}
                whileHover={{ y: -3 }}
                className="bg-cinza-escuro text-branco rounded-md p-gutter-xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg"
              >
                <div className="flex items-start gap-gutter-md">
                  <span className="w-12 h-12 rounded bg-verde-principal text-branco inline-flex items-center justify-center shrink-0">
                    <ServiceIcon name={feat.icon} className="w-6 h-6" />
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-verde-claro uppercase tracking-wider">
                      {feat.code} · {feat.categoryTag}
                    </span>
                    <h3 className="font-headline text-title-lg text-branco">
                      {feat.title}
                    </h3>
                    <p className="font-body text-body-md text-verde-claro max-w-2xl">
                      {feat.description || (feat.items || []).join(' · ')}
                    </p>
                  </div>
                </div>

                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="shrink-0">
                  <Link
                    href={`/contactos?servico=${encodeURIComponent(feat.title)}#formulario-orcamento`}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-verde-claro text-light-on-primary-container font-label text-label-lg hover:bg-branco transition-colors duration-150 whitespace-nowrap"
                  >
                    <span>Propor Parceria</span>
                  </Link>
                </motion.div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* DIFERENCIAIS COMPETITIVOS & COMPROMISSO INSTITUCIONAL */}
        <section className="bg-light-surface-container-low py-section-sm lg:py-section-lg border-b border-light-outline-variant/30">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.48, ease: EASE_OUT }}
              className="rounded-lg overflow-hidden shadow-md border border-light-outline-variant/40 bg-verde-principal text-branco grid grid-cols-1 lg:grid-cols-12 items-stretch group"
            >
              <div className="lg:col-span-5 overflow-hidden">
                <MediaImage
                  src={commitmentMedia.url}
                  alt={commitmentMedia.alt}
                  className="w-full h-[240px] lg:h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  fallbackTitle="Operações Logísticas e Industriais"
                />
              </div>
              <div className="lg:col-span-7 p-gutter-xl flex flex-col justify-center gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <ShieldCheck className="w-6 h-6 text-branco shrink-0" aria-hidden="true" />
                  <h3 className="font-headline text-headline-md text-branco">
                    Compromisso Institucional
                  </h3>
                </div>
                <p className="font-body text-body-lg text-branco text-pretty">
                  {company.commitment}
                </p>
              </div>
            </motion.div>

            <div className="flex flex-col gap-gutter-lg">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
              >
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                  Posicionamento Estratégico
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
                  Diferenciais Competitivos
                </h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                {COMPETITIVE_ADVANTAGES.map((adv, idx) => (
                  <motion.div
                    key={adv.num}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE_OUT }}
                    whileHover={{ y: -3 }}
                    className={`${
                      adv.spanTwo ? 'md:col-span-2' : ''
                    } bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-md shadow-sm hover:border-light-primary hover:shadow-md transition-all duration-150 flex items-center justify-between gap-gutter-md`}
                  >
                    <div className="flex items-center gap-gutter-md">
                      <span className="w-9 h-9 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                        <ServiceIcon name={adv.icon} className="w-5 h-5" />
                      </span>
                      <span className="font-title text-title-md text-light-on-surface">
                        {adv.title}
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-light-primary tabular-nums shrink-0">
                      {adv.num}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PROJECTOS REALIZADOS (DINÂMICO VIA ADMIN CMS) */}
        <section
          id="projectos"
          className="bg-light-surface py-section-sm lg:py-section-lg border-b border-light-outline-variant/30"
        >
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-lg">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="flex flex-col gap-gutter-xs max-w-2xl"
            >
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                Portfólio Dinâmico
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Projectos Realizados
              </h2>
            </motion.div>

            {projects.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className="rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-low p-section-sm text-center flex flex-col items-center gap-gutter-md"
              >
                <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
                  <FolderOpen className="w-6 h-6" aria-hidden="true" />
                </span>
                <div className="max-w-md flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    Galeria em actualização
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    O portfólio de obras e projectos executados pela AMN Soluções Integradas encontra-se em actualização contínua.
                  </p>
                </div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/contactos#formulario-orcamento"
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded border border-light-primary bg-light-surface text-light-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
                  >
                    <span>Solicitar Portfólio Institucional</span>
                    <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                  </Link>
                </motion.div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                {projects.map((proj, idx) => (
                  <motion.article
                    key={proj.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.38,
                      delay: Math.min(idx * 0.06, 0.24),
                      ease: EASE_OUT,
                    }}
                    whileHover={{ y: -4 }}
                    className="group bg-light-surface rounded-md border border-light-outline-variant/40 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container">
                        <MediaImage
                          src={proj.imageUrl}
                          alt={proj.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          fallbackTitle={proj.title}
                        />
                      </div>
                      <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                        <p className="font-label text-label-sm text-light-primary">
                          {proj.category} · {proj.location}
                        </p>
                        <h3 className="font-headline text-title-lg text-light-on-surface">
                          {proj.title}
                        </h3>
                        {proj.client && (
                          <p className="font-label text-label-sm text-light-on-surface-variant">
                            Cliente: {proj.client}
                          </p>
                        )}
                        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                          {proj.summary}
                        </p>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CHAMADA PARA CONTACTO */}
        <section id="contactos" className="bg-cinza-escuro text-branco py-section-sm">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42, ease: EASE_OUT }}
            className="max-w-7xl mx-auto px-page-margin flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg"
          >
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <h2 className="font-headline text-headline-md text-branco">
                Precisa de uma solução integrada para a sua empresa?
              </h2>
              <p className="font-body text-body-md text-verde-claro">
                A nossa equipa técnica e comercial está disponível para analisar o seu projecto e apresentar uma proposta à medida.
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex flex-wrap items-center gap-gutter-md shrink-0"
            >
              <Link
                href="/contactos#formulario-orcamento"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-verde-claro text-light-on-primary-container font-label text-label-lg hover:bg-branco transition-colors duration-150 whitespace-nowrap"
              >
                <span>Solicitar Orçamento</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </Link>
            </motion.div>
          </motion.div>
        </section>
      </main>

      <SiteFooter company={company} socials={socials} />
    </>
  );
}
