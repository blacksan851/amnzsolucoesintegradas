'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Shield,
} from 'lucide-react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function ContactsClient({ initialData, preselectedService = '' }) {
  const { company, services = [], socials } = initialData;

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(preselectedService);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHp, setWebsiteHp] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const cleanPhone = (company?.phone || '+258 82 395 5970').replace(/\s+/g, '');
  const cleanWhatsapp = (company?.whatsapp || '+258823955970').replace(/[^\d]/g, '');

  const hasPreselectedOption =
    preselectedService &&
    !services.some((s) => s.title === preselectedService);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (websiteHp.trim().length > 0) return;

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !service.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      setErrorMsg('Por favor, preencha todos os campos obrigatórios antes de enviar.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setErrorMsg('Indique um endereço de email válido.');
      return;
    }

    if (message.trim().length < 10) {
      setErrorMsg('Descreva a sua necessidade com pelo menos 10 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          company: companyName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service: service.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website_hp: websiteHp,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Não foi possível registar a solicitação.');
        return;
      }

      setSuccessMsg(
        'Solicitação registada com sucesso. A equipa da AMN Soluções Integradas entrará em contacto brevemente.'
      );
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setService('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg('Erro de ligação ao servidor. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-light-surface-container-low min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-section-sm">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Bloco Bento 1: Título & Introdução (4 cols) */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="lg:col-span-4 bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col justify-center gap-gutter-xs"
          >
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
              Atendimento Corporativo
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Contactos
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Envie a sua solicitação comercial ou institucional. Todas as mensagens são registadas directamente para acompanhamento pela nossa equipa.
            </p>
            {company?.hours && (
              <p className="font-label text-label-sm text-light-primary pt-gutter-xs">
                {company.hours}
              </p>
            )}
          </motion.section>

          {/* Bloco Bento 2: 3 Células de Informação Institucional (8 cols) */}
          <section
            aria-label="Canais de Contacto"
            className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
          >
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT }}
              whileHover={{ y: -3 }}
              className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-gutter-md h-full"
            >
              <span className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Sede Institucional
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  {company?.address ||
                    'Bairro Matola A, Cidade da Matola, Província de Maputo – Moçambique.'}
                </p>
              </div>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT }}
              whileHover={{ y: -3 }}
              className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-gutter-md h-full"
            >
              <span className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Telefone &amp; WhatsApp
                </h3>
                <div className="flex flex-col gap-gutter-xs mt-1 font-body text-body-md">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="text-light-primary hover:underline tabular-nums"
                  >
                    {company?.phone || '+258 82 395 5970'} (Chamadas)
                  </a>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-light-on-surface-variant hover:text-light-primary transition-colors tabular-nums"
                  >
                    {company?.whatsapp || '+258 82 395 5970'} (WhatsApp)
                  </a>
                </div>
              </div>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18, ease: EASE_OUT }}
              whileHover={{ y: -3 }}
              className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-gutter-md h-full"
            >
              <span className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Email Institucional
                </h3>
                <a
                  href={`mailto:${company?.email || 'geral@amnsolucoesintegradas.com'}`}
                  className="font-body text-body-md text-light-primary hover:underline mt-1 inline-block break-all"
                >
                  {company?.email || 'geral@amnsolucoesintegradas.com'}
                </a>
              </div>
            </motion.article>
          </section>

          {/* Bloco Bento 3: Matriz de Campos do Formulário (9 cols) */}
          <motion.section
            id="formulario-orcamento"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT }}
            className="lg:col-span-9 bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-xl shadow-sm"
          >
            <div className="mb-gutter-lg">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Solicitar Orçamento ou Informação
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Preencha os dados abaixo. Os campos marcados com * são obrigatórios.
              </p>
            </div>

            <form
              id="contact-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-gutter-md"
              noValidate
            >
              <input
                type="text"
                name="website_hp"
                value={websiteHp}
                onChange={(e) => setWebsiteHp(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Nome completo *
                  </span>
                  <input
                    type="text"
                    name="full_name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex.: António Mucavele"
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Nome da empresa
                  </span>
                  <input
                    type="text"
                    name="company"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex.: Empresa Cliente, LDA"
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Email *
                  </span>
                  <div className="relative flex items-center">
                    <Mail
                      aria-hidden="true"
                      className="w-5 h-5 text-light-on-surface-variant absolute left-3 pointer-events-none"
                    />
                    <input
                      type="email"
                      name="email"
                      required
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nome@empresa.co.mz"
                      className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                    />
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Telefone *
                  </span>
                  <div className="relative flex items-center">
                    <Phone
                      aria-hidden="true"
                      className="w-5 h-5 text-light-on-surface-variant absolute left-3 pointer-events-none"
                    />
                    <input
                      type="tel"
                      name="phone"
                      required
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+258 84 000 0000"
                      className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Serviço pretendido *
                  </span>
                  <select
                    name="service"
                    required
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                  >
                    <option value="">Seleccione uma área...</option>
                    {services.map((srv) => (
                      <option key={srv.id} value={srv.title}>
                        {srv.code} — {srv.title}
                      </option>
                    ))}
                    {hasPreselectedOption && (
                      <option value={preselectedService}>{preselectedService}</option>
                    )}
                    <option value="Outro / Informação Geral">
                      Outro / Informação Geral
                    </option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Assunto *
                  </span>
                  <input
                    type="text"
                    name="subject"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex.: Pedido de cotação logística"
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Descrição da necessidade *
                </span>
                <textarea
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Descreva os detalhes do serviço, prazos ou especificações técnicas pretendidas..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                />
              </label>

              <AnimatePresence>
                {errorMsg && (
                  <motion.div
                    key="contact-error"
                    role="alert"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="rounded bg-light-error-container text-light-on-error-container px-gutter-md py-3 text-body-md flex items-center gap-gutter-sm"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}

                {successMsg && (
                  <motion.div
                    key="contact-success"
                    role="status"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="rounded bg-light-primary-container text-light-on-primary-container px-gutter-md py-3 text-body-md flex items-center gap-gutter-sm"
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{successMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </motion.section>

          {/* Bloco Bento 4: Coluna Dedicada de Submissão e Segurança (3 cols) */}
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: EASE_OUT }}
            className="lg:col-span-3 bg-cinza-escuro text-branco rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg"
          >
            <div className="flex flex-col gap-gutter-md">
              <span className="w-11 h-11 rounded bg-verde-principal text-branco inline-flex items-center justify-center shrink-0">
                <Shield className="w-[22px] h-[22px]" aria-hidden="true" />
              </span>
              <span className="font-body text-body-md text-verde-claro">
                Protecção anti-spam e validação activa no servidor
              </span>
            </div>

            <motion.button
              type="submit"
              form="contact-form"
              disabled={submitting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-4 rounded bg-verde-claro text-light-on-primary-container font-label text-label-lg hover:bg-branco transition-colors duration-150 shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>A ENVIAR...</span>
                </>
              ) : (
                <span>ENVIAR SOLICITAÇÃO</span>
              )}
            </motion.button>
          </motion.aside>
        </div>
      </main>

      <SiteFooter company={company} socials={socials} />
    </div>
  );
}
