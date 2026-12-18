'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Layers,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';

export function CompanyPanel({ company, onSave, saving }) {
  const [form, setForm] = useState({
    heroBadge: company.heroBadge || '',
    heroTitle: company.heroTitle || '',
    heroSubtitle: company.heroSubtitle || '',
    aboutTitle: company.aboutTitle || '',
    aboutText1: company.aboutText1 || '',
    aboutText2: company.aboutText2 || '',
    mission: company.mission || '',
    vision: company.vision || '',
    values: Array.isArray(company.values) ? [...company.values] : [],
    commitment: company.commitment || '',
  });
  const [newValue, setNewValue] = useState('');

  function addValue() {
    const trimmed = newValue.trim();
    if (!trimmed) return;
    if (!form.values.includes(trimmed)) {
      setForm({ ...form, values: [...form.values, trimmed] });
    }
    setNewValue('');
  }

  function removeValue(val) {
    if (form.values.length <= 1) return;
    setForm({ ...form, values: form.values.filter((v) => v !== val) });
  }

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Gestão Institucional da Empresa
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Edite os textos oficiais da página inicial, identidade corporativa e princípios estratégicos.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(form)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          <Save className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{saving ? 'A guardar...' : 'Guardar Alterações'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-md text-light-on-surface border-b border-light-outline-variant/30 pb-2">
              Secção Principal (Hero)
            </h3>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Etiqueta Regional
              </span>
              <input
                type="text"
                value={form.heroBadge}
                onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Título Principal
              </span>
              <input
                type="text"
                value={form.heroTitle}
                onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Subtítulo de Apresentação
              </span>
              <textarea
                rows={3}
                value={form.heroSubtitle}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <div className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-md text-light-on-surface border-b border-light-outline-variant/30 pb-2">
              Quem Somos &amp; Compromisso
            </h3>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Parágrafo Institucional 1
              </span>
              <textarea
                rows={3}
                value={form.aboutText1}
                onChange={(e) => setForm({ ...form, aboutText1: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Parágrafo Institucional 2
              </span>
              <textarea
                rows={3}
                value={form.aboutText2}
                onChange={(e) => setForm({ ...form, aboutText2: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Compromisso Institucional
              </span>
              <textarea
                rows={3}
                value={form.commitment}
                onChange={(e) => setForm({ ...form, commitment: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-verde-principal p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-md text-light-on-surface">
              Missão, Visão &amp; Valores
            </h3>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Missão Institucional
              </span>
              <textarea
                rows={3}
                value={form.mission}
                onChange={(e) => setForm({ ...form, mission: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Visão Estratégica
              </span>
              <textarea
                rows={3}
                value={form.vision}
                onChange={(e) => setForm({ ...form, vision: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Valores Corporativos ({form.values.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {form.values.map((val) => (
                  <span
                    key={val}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-surface-container text-light-on-surface font-label text-label-sm"
                  >
                    <span>{val}</span>
                    <button
                      type="button"
                      onClick={() => removeValue(val)}
                      aria-label={`Remover ${val}`}
                      className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="text"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addValue();
                    }
                  }}
                  placeholder="Adicionar valor..."
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-body-md"
                />
                <button
                  type="button"
                  onClick={addValue}
                  className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactsConfigPanel({ company, onSave, saving }) {
  const [form, setForm] = useState({
    address: company.address || '',
    email: company.email || '',
    phone: company.phone || '',
    whatsapp: company.whatsapp || '',
    hours: company.hours || '',
  });

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Contactos Institucionais
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Dados sincronizados automaticamente com o rodapé e a página /contactos.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(form)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{saving ? 'A guardar...' : 'Guardar Contactos'}</span>
        </button>
      </div>

      <div className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <label className="flex flex-col gap-gutter-xs md:col-span-2">
          <span className="font-label text-label-lg text-light-on-surface">
            Endereço Físico Oficial
          </span>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
          />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface">
            Email Institucional
          </span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
          />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface">
            Telefone Principal
          </span>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface">
            WhatsApp Corporativo
          </span>
          <input
            type="tel"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface">
            Horário de Atendimento
          </span>
          <input
            type="text"
            value={form.hours}
            onChange={(e) => setForm({ ...form, hours: e.target.value })}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
          />
        </label>
      </div>
    </section>
  );
}

const PRESET_IMAGES = [
  { label: 'Sede Corporativa', url: '/images/hero_corporate_africa.jpg' },
  { label: 'Equipa Executiva', url: '/images/about_institutional.jpg' },
  { label: 'Logística & Indústria', url: '/images/logistics_industrial.jpg' },
];

export function MediaPanel({ media, onSave, saving }) {
  const [drafts, setDrafts] = useState(() =>
    Object.fromEntries(media.map((m) => [m.slot, { ...m }]))
  );

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Gestão de Imagens Institucionais
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
          Substitua ou actualize os visuais estratégicos da página inicial com pré-visualização imediata.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        {['hero', 'about', 'commitment'].map((slot) => {
          const item = drafts[slot] || { slot, label: slot, url: '', alt: '' };
          return (
            <div
              key={slot}
              className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-light-primary font-label text-label-sm uppercase">
                    <ImageIcon className="w-4 h-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                </div>

                <div className="aspect-[16/9] rounded overflow-hidden bg-light-surface-container border border-light-outline-variant/30">
                  {item.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setDrafts({
                          ...drafts,
                          [slot]: { ...item, url: preset.url },
                        })
                      }
                      className={`px-2 py-1 rounded text-label-sm font-label border cursor-pointer ${
                        item.url === preset.url
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant/50 hover:border-light-primary'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Caminho ou URL da Imagem
                  </span>
                  <input
                    type="text"
                    value={item.url}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...item, url: e.target.value },
                      })
                    }
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Texto Alternativo (SEO / Acessibilidade)
                  </span>
                  <input
                    type="text"
                    value={item.alt}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...item, alt: e.target.value },
                      })
                    }
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => onSave(item)}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Guardar Imagem</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function SocialsPanel({ socials, onSave, saving }) {
  const [rows, setRows] = useState(socials);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Redes Sociais
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Active ou configure os canais digitais exibidos no rodapé institucional.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(rows)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{saving ? 'A guardar...' : 'Guardar Redes Sociais'}</span>
        </button>
      </div>

      <div className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        {rows.map((row, idx) => (
          <div
            key={row.platform}
            className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center pb-gutter-md border-b last:border-b-0 border-light-outline-variant/30"
          >
            <div className="md:col-span-3 flex items-center gap-2 font-label text-label-lg text-light-on-surface">
              <Globe className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <span>{row.platform}</span>
            </div>
            <div className="md:col-span-7">
              <input
                type="url"
                value={row.url}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...row, url: e.target.value };
                  setRows(next);
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = [...rows];
                  next[idx] = { ...row, active: !row.active };
                  setRows(next);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                  row.active
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                {row.active ? (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Visível</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Oculto</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SeoPanel({ settings, onSave, saving }) {
  const [form, setForm] = useState({
    seoTitle: settings.seoTitle || '',
    seoDescription: settings.seoDescription || '',
    seoKeywords: settings.seoKeywords || '',
    ogImageUrl: settings.ogImageUrl || '/images/hero_corporate_africa.jpg',
  });

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Optimização para Motores de Busca (SEO)
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Metadados institucionais e pré-visualização em resultados de pesquisa.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(form)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{saving ? 'A guardar...' : 'Guardar SEO'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-7 bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Título Meta (Title Tag)
              </span>
              <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                {form.seoTitle.length} / 180
              </span>
            </div>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Descrição Meta
              </span>
              <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                {form.seoDescription.length} / 500
              </span>
            </div>
            <textarea
              rows={3}
              value={form.seoDescription}
              onChange={(e) =>
                setForm({ ...form, seoDescription: e.target.value })
              }
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              Palavras-chave (separadas por vírgula)
            </span>
            <input
              type="text"
              value={form.seoKeywords}
              onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              Imagem de Partilha (OpenGraph)
            </span>
            <input
              type="text"
              value={form.ogImageUrl}
              onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
            />
          </label>
        </div>

        {/* Live Search Snippet Preview */}
        <div className="lg:col-span-5 bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2 font-label text-label-sm uppercase text-light-primary">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Pré-visualização nos Motores de Busca</span>
          </div>
          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant/40 flex flex-col gap-1.5">
            <span className="text-xs text-light-on-surface-variant">
              https://amnsolucoesintegradas.com
            </span>
            <p className="font-headline text-title-md text-light-primary leading-snug">
              {form.seoTitle || 'AMN Soluções Integradas, LDA'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
              {form.seoDescription ||
                'Empresa multidisciplinar em Moçambique dedicada a soluções integradas.'}
            </p>
          </div>
          {form.ogImageUrl && (
            <div className="rounded overflow-hidden border border-light-outline-variant/40 aspect-[16/9] bg-light-surface-container">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.ogImageUrl}
                alt="Pré-visualização OpenGraph"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function PagesPanel({ pages = [], onSavePage, saving }) {
  const [drafts, setDrafts] = useState(() =>
    Object.fromEntries(pages.map((p) => [p.slug || p.id, { ...p }]))
  );

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Gestão de Páginas e Secções Públicas
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
          Configure títulos, metadados e visibilidade das páginas e secções do website público sem alterar a estrutura visual.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {pages.map((pg) => {
          const key = pg.slug || pg.id;
          const draft = drafts[key] || pg;
          return (
            <article
              key={key}
              className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant/30 pb-2">
                  <div>
                    <span className="font-label text-label-sm text-light-primary uppercase">
                      /{draft.slug === 'inicio' ? '' : draft.slug}
                    </span>
                    <h3 className="font-headline text-title-md text-light-on-surface">
                      {draft.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDrafts({
                        ...drafts,
                        [key]: { ...draft, visible: !draft.visible },
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded font-label text-label-sm cursor-pointer ${
                      draft.visible
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {draft.visible ? (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Visível</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Oculta</span>
                      </>
                    )}
                  </button>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Título da Página / Secção
                  </span>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [key]: { ...draft, title: e.target.value },
                      })
                    }
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Subtítulo / Resumo
                  </span>
                  <input
                    type="text"
                    value={draft.subtitle || ''}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [key]: { ...draft, subtitle: e.target.value },
                      })
                    }
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Meta Título (SEO)
                  </span>
                  <input
                    type="text"
                    value={draft.metaTitle || ''}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [key]: { ...draft, metaTitle: e.target.value },
                      })
                    }
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Meta Descrição (SEO)
                  </span>
                  <textarea
                    rows={2}
                    value={draft.metaDescription || ''}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [key]: { ...draft, metaDescription: e.target.value },
                      })
                    }
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => onSavePage(key, draft)}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Guardar Página</span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function SettingsPanel({ settings, storageMode, onSave, saving }) {
  const [form, setForm] = useState({
    antiSpamEnabled: Boolean(settings.antiSpamEnabled),
    maintenanceMode: Boolean(settings.maintenanceMode),
    notifyEmail: settings.notifyEmail || 'geral@amnsolucoesintegradas.com',
  });

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Configurações Gerais e Segurança
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Parâmetros operacionais, protecção de formulários e estado da segurança Firebase &amp; Firestore.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(form)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{saving ? 'A guardar...' : 'Guardar Configurações'}</span>
        </button>
      </div>

      <div className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
        <label className="flex items-center justify-between gap-4 pb-gutter-md border-b border-light-outline-variant/30 cursor-pointer">
          <div>
            <p className="font-label text-label-lg text-light-on-surface">
              Protecção Anti-Spam Activa
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Validação rigorosa com Zod no servidor e campo honeypot contra bots.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.antiSpamEnabled}
            onChange={(e) =>
              setForm({ ...form, antiSpamEnabled: e.target.checked })
            }
            className="w-5 h-5 rounded border-light-outline-variant text-light-primary"
          />
        </label>

        <label className="flex items-center justify-between gap-4 pb-gutter-md border-b border-light-outline-variant/30 cursor-pointer">
          <div>
            <p className="font-label text-label-lg text-light-on-surface">
              Modo de Manutenção
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Sinaliza janela de manutenção programada no portal institucional.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.maintenanceMode}
            onChange={(e) =>
              setForm({ ...form, maintenanceMode: e.target.checked })
            }
            className="w-5 h-5 rounded border-light-outline-variant text-light-primary"
          />
        </label>

        <label className="flex flex-col gap-1 max-w-md">
          <span className="font-label text-label-lg text-light-on-surface">
            Email de Notificações Internas
          </span>
          <input
            type="email"
            value={form.notifyEmail}
            onChange={(e) => setForm({ ...form, notifyEmail: e.target.value })}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface"
          />
        </label>

        <div className="rounded bg-light-surface-container-low border border-light-outline-variant/40 p-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <Layers className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-label text-label-sm uppercase text-light-primary">
                Arquitectura de Segurança e Base de Dados
              </p>
              <p className="font-body text-body-md text-light-on-surface mt-0.5">
                {storageMode === 'firebase-firestore'
                  ? 'Firebase Authentication + Cloud Firestore com Regras de Segurança e validação de tokens no servidor'
                  : 'Sessão protegida via Firebase Authentication e Cloud Firestore'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Protegido</span>
          </span>
        </div>
      </div>
    </section>
  );
}

export function UsersPanel({
  users = [],
  invites = [],
  currentUser,
  onCreate,
  onToggleActive,
  onChangeRole,
  onDelete,
}) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('EDITOR');

  const isAdmin = currentUser?.role === 'ADMIN';

  async function handleCreate(e) {
    e.preventDefault();
    const ok = await onCreate({ name, email, role, active: true });
    if (ok) {
      setName('');
      setEmail('');
      setRole('EDITOR');
      setShowForm(false);
    }
  }

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Gestão de Utilizadores e Permissões (RBAC)
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Apenas emails autorizados nesta lista podem autenticar-se via Firebase Authentication em /admin/login.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary cursor-pointer"
          >
            <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Autorizar Novo Acesso</span>
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="rounded bg-light-surface-container p-4 text-body-md text-light-on-surface-variant border border-light-outline-variant/40">
          O seu perfil actual é <strong>Editor</strong>. Apenas utilizadores com função <strong>Administrador</strong> podem gerir permissões de acesso e configurações globais.
        </div>
      )}

      {showForm && isAdmin && (
        <form
          onSubmit={handleCreate}
          className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-end"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">Nome</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Maria Nhantumbo"
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-sm text-light-on-surface">
              Email Google (Firebase Auth)
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colaborador@empresa.com"
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
            />
          </label>
          <div className="flex items-center gap-2">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md flex-1"
            >
              <option value="EDITOR">Editor</option>
              <option value="ADMIN">Administrador</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary cursor-pointer"
            >
              Autorizar
            </button>
          </div>
        </form>
      )}

      {/* Active Accounts Table */}
      <div className="bg-light-surface rounded-md border border-light-outline-variant/50 overflow-x-auto shadow-sm">
        <div className="px-gutter-md py-3 border-b border-light-outline-variant/40 bg-light-surface-container-low/50">
          <h3 className="font-headline text-title-md text-light-on-surface">
            Contas Activas ({users.length})
          </h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant/50">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                Nome
              </th>
              <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                Email
              </th>
              <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                Função
              </th>
              <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                Estado
              </th>
              <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant text-right">
                Acções
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/30 text-body-md">
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-gutter-md py-6 text-center text-light-on-surface-variant">
                  Apenas administradores autorizados têm acesso a esta listagem.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf =
                  String(u.uid || u.id) === String(currentUser?.uid || currentUser?.id);
                return (
                  <tr key={u.id}>
                    <td className="px-gutter-md py-3 text-light-on-surface font-medium">
                      <span className="inline-flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
                        <span>{u.name}</span>
                      </span>
                    </td>
                    <td className="px-gutter-md py-3 text-light-on-surface-variant">
                      {u.email}
                    </td>
                    <td className="px-gutter-md py-3 font-label text-label-sm">
                      {isAdmin && !isSelf ? (
                        <select
                          value={u.role}
                          onChange={(e) => onChangeRole(u, e.target.value, 'user')}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1 text-label-sm"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="EDITOR">EDITOR</option>
                        </select>
                      ) : (
                        u.role
                      )}
                    </td>
                    <td className="px-gutter-md py-3 font-label text-label-sm">
                      <span className={u.active ? 'text-light-primary' : 'text-light-error'}>
                        {u.active ? 'Activo' : 'Suspenso'}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3 text-right">
                      {isAdmin && !isSelf && (
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleActive(u, 'user')}
                            className="text-label-sm font-label text-light-primary hover:underline cursor-pointer"
                          >
                            {u.active ? 'Suspender' : 'Reactivar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(u.id, 'user')}
                            aria-label={`Eliminar ${u.name}`}
                            className="text-light-error hover:opacity-80 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pre-Authorized Invites Table */}
      {isAdmin && (
        <div className="bg-light-surface rounded-md border border-light-outline-variant/50 overflow-x-auto shadow-sm">
          <div className="px-gutter-md py-3 border-b border-light-outline-variant/40 bg-light-surface-container-low/50">
            <h3 className="font-headline text-title-md text-light-on-surface">
              Autorizações por Email / Convites ({invites.length})
            </h3>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant/50">
              <tr>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Nome
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Email Autorizado
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Função
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Estado
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant text-right">
                  Acções
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/30 text-body-md">
              {invites.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-gutter-md py-6 text-center text-light-on-surface-variant">
                    Nenhum convite pendente registado.
                  </td>
                </tr>
              ) : (
                invites.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-gutter-md py-3 text-light-on-surface font-medium">
                      {inv.name}
                    </td>
                    <td className="px-gutter-md py-3 text-light-on-surface-variant">
                      {inv.email}
                    </td>
                    <td className="px-gutter-md py-3 font-label text-label-sm">
                      {inv.role}
                    </td>
                    <td className="px-gutter-md py-3 font-label text-label-sm">
                      <span className={inv.active ? 'text-light-primary' : 'text-light-error'}>
                        {inv.active ? 'Autorizado' : 'Revogado'}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleActive(inv, 'invite')}
                          className="text-label-sm font-label text-light-primary hover:underline cursor-pointer"
                        >
                          {inv.active ? 'Revogar' : 'Autorizar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(inv.email, 'invite')}
                          aria-label={`Remover convite ${inv.email}`}
                          className="text-light-error hover:opacity-80 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function ProjectsPanel({ projects, onCreate, onUpdate, onDelete }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState({
    title: '',
    category: 'Implementação de Projectos',
    location: 'Matola, Maputo',
    client: '',
    summary: '',
    imageUrl: '/images/logistics_industrial.jpg',
    published: true,
  });

  function openNew() {
    setEditing(null);
    setForm({
      title: '',
      category: 'Implementação de Projectos',
      location: 'Matola, Maputo',
      client: '',
      summary: '',
      imageUrl: '/images/logistics_industrial.jpg',
      published: true,
    });
    setModalOpen(true);
  }

  function openEdit(proj) {
    setEditing(proj);
    setForm({
      title: proj.title,
      category: proj.category,
      location: proj.location,
      client: proj.client || '',
      summary: proj.summary,
      imageUrl: proj.imageUrl,
      published: proj.published,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = editing
      ? await onUpdate(editing.id, form)
      : await onCreate(form);
    if (ok) setModalOpen(false);
  }

  const visibleProjects = projects.filter((p) => {
    if (statusFilter === 'published') return p.published;
    if (statusFilter === 'draft') return !p.published;
    return true;
  });

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Gestão de Projectos e Obras
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Controle o portfólio exibido dinamicamente na página inicial.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <div className="flex items-center gap-1 bg-light-surface p-1 rounded border border-light-outline-variant/60">
            {[
              { id: 'all', label: `Todos (${projects.length})` },
              {
                id: 'published',
                label: `Publicados (${projects.filter((p) => p.published).length})`,
              },
              {
                id: 'draft',
                label: `Rascunhos (${projects.filter((p) => !p.published).length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 rounded font-label text-label-sm cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary cursor-pointer"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Adicionar Projecto</span>
          </button>
        </div>
      </div>

      {modalOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface rounded-md border border-light-outline-variant/50 p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <h3 className="font-headline text-title-md text-light-on-surface">
            {editing ? 'Editar Projecto' : 'Novo Projecto'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Título *</span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Categoria *</span>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Localização *</span>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Cliente</span>
              <input
                type="text"
                value={form.client}
                onChange={(e) => setForm({ ...form, client: e.target.value })}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
              />
            </label>
            <div className="md:col-span-2 flex flex-col gap-2">
              <span className="font-label text-label-sm">Imagem do Projecto *</span>
              <div className="flex flex-wrap gap-2">
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setForm({ ...form, imageUrl: preset.url })}
                    className={`px-2.5 py-1 rounded text-label-sm font-label border cursor-pointer ${
                      form.imageUrl === preset.url
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant/50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
              />
            </div>
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-sm">Resumo / Descrição *</span>
              <textarea
                rows={3}
                required
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
              />
            </label>
          </div>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <label className="inline-flex items-center gap-2 font-label text-label-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="rounded border-light-outline-variant text-light-primary"
              />
              <span>Publicar na galeria pública</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-body-md cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                Guardar Projecto
              </button>
            </div>
          </div>
        </form>
      )}

      {visibleProjects.length === 0 ? (
        <div className="bg-light-surface rounded-md border border-dashed border-light-outline-variant p-section-sm text-center flex flex-col items-center gap-gutter-md">
          <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
            <FolderOpen className="w-6 h-6" aria-hidden="true" />
          </span>
          <div className="max-w-md flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Nenhum projecto encontrado
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              A galeria pública começa vazia por definição. Utilize o botão acima para carregar fotografias, título, categoria e estado de publicação de trabalhos reais.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {visibleProjects.map((proj) => (
            <article
              key={proj.id}
              className="bg-light-surface rounded-md border border-light-outline-variant/40 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-light-surface-container overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proj.imageUrl}
                    alt={proj.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <p className="font-label text-label-sm text-light-primary">
                    {proj.category} · {proj.location} ·{' '}
                    {proj.published ? 'Publicado' : 'Rascunho'}
                  </p>
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    {proj.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                    {proj.summary}
                  </p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-light-outline-variant/30 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(proj.id, { ...proj, published: !proj.published })
                  }
                  className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                >
                  {proj.published ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ocultar</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Publicar</span>
                    </>
                  )}
                </button>
                <div className="inline-flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openEdit(proj)}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(proj.id)}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-error hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
