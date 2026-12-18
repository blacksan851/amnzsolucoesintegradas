'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Plus,
  Search,
  Star,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import ServiceIcon from './ServiceIcon';

const ICON_OPTIONS = [
  { id: 'megaphone', label: 'Marketing' },
  { id: 'store', label: 'Comércio' },
  { id: 'factory', label: 'Indústria' },
  { id: 'globe', label: 'Comércio Externo' },
  { id: 'truck', label: 'Logística' },
  { id: 'wrench', label: 'Engenharia' },
  { id: 'handshake', label: 'Parcerias' },
  { id: 'briefcase', label: 'Corporativo' },
  { id: 'network', label: 'Rede' },
  { id: 'layers', label: 'Operações' },
  { id: 'zap', label: 'Agilidade' },
  { id: 'scale', label: 'Conformidade' },
];

const GROUP_LABELS = {
  comercio: 'Comércio & Indústria',
  operacoes: 'Logística & Projectos',
};

const TONE_LABELS = {
  primary: 'Verde Principal',
  secondary: 'Verde Secundário',
  dark: 'Destaque Escuro',
};

function createEmptyForm(services) {
  const maxOrder = services.reduce(
    (max, item) => Math.max(max, Number(item.order) || 0),
    0
  );
  const nextOrder = Math.min(99, maxOrder + 1);
  return {
    order: nextOrder,
    code: String(nextOrder).padStart(2, '0'),
    categoryTag: 'SERVIÇOS',
    filterGroup: 'operacoes',
    title: '',
    description: '',
    items: [''],
    icon: 'briefcase',
    accentTone: 'primary',
    published: true,
    featured: false,
  };
}

export default function AdminServicesPanel({
  services,
  saving,
  initialOpenCreate = false,
  onCreateService,
  onUpdateService,
  onDeleteService,
  onReorderServices,
}) {
  const [viewMode, setViewMode] = useState('grid');
  const [filterMode, setFilterMode] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [formOpen, setFormOpen] = useState(Boolean(initialOpenCreate));
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState(() => createEmptyForm(services));
  const [formError, setFormError] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const sortedServices = useMemo(
    () => [...services].sort((a, b) => Number(a.order) - Number(b.order)),
    [services]
  );

  const stats = useMemo(
    () => ({
      total: sortedServices.length,
      published: sortedServices.filter((s) => s.published).length,
      hidden: sortedServices.filter((s) => !s.published).length,
      featured: sortedServices.filter((s) => s.featured).length,
    }),
    [sortedServices]
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedServices.filter((srv) => {
      if (filterMode === 'comercio' && srv.filterGroup !== 'comercio') return false;
      if (filterMode === 'operacoes' && srv.filterGroup !== 'operacoes') return false;
      if (filterMode === 'published' && !srv.published) return false;
      if (filterMode === 'hidden' && srv.published) return false;

      if (!q) return true;
      const inItems = (srv.items || []).some((it) => it.toLowerCase().includes(q));
      return (
        String(srv.code || '').toLowerCase().includes(q) ||
        String(srv.title || '').toLowerCase().includes(q) ||
        String(srv.categoryTag || '').toLowerCase().includes(q) ||
        String(srv.description || '').toLowerCase().includes(q) ||
        inItems
      );
    });
  }, [sortedServices, filterMode, searchQuery]);

  function openNew() {
    setEditingService(null);
    setForm(createEmptyForm(sortedServices));
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(srv) {
    setEditingService(srv);
    setForm({
      order: Number(srv.order) || 1,
      code: srv.code || String(srv.order || 1).padStart(2, '0'),
      categoryTag: srv.categoryTag || 'SERVIÇOS',
      filterGroup: srv.filterGroup === 'comercio' ? 'comercio' : 'operacoes',
      title: srv.title || '',
      description: srv.description || '',
      items:
        Array.isArray(srv.items) && srv.items.length > 0 ? [...srv.items] : [''],
      icon: srv.icon || 'briefcase',
      accentTone: ['primary', 'secondary', 'dark'].includes(srv.accentTone)
        ? srv.accentTone
        : 'primary',
      published: Boolean(srv.published),
      featured: Boolean(srv.featured),
    });
    setFormError('');
    setFormOpen(true);
  }

  function updateItemAt(index, value) {
    setForm((prev) => {
      const next = [...prev.items];
      next[index] = value;
      return { ...prev, items: next };
    });
  }

  function addItemField() {
    setForm((prev) => {
      if (prev.items.length >= 10) return prev;
      return { ...prev, items: [...prev.items, ''] };
    });
  }

  function removeItemField(index) {
    setForm((prev) => {
      if (prev.items.length <= 1) {
        return { ...prev, items: [''] };
      }
      return { ...prev, items: prev.items.filter((_, i) => i !== index) };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const cleanItems = form.items.map((item) => item.trim()).filter(Boolean);
    if (!form.title.trim() || form.title.trim().length < 2) {
      setFormError('Indique o título do serviço (mínimo 2 caracteres).');
      return;
    }
    if (!form.code.trim()) {
      setFormError('Indique o código do serviço (ex.: 01).');
      return;
    }
    if (!form.categoryTag.trim() || form.categoryTag.trim().length < 2) {
      setFormError('Indique a etiqueta de sector.');
      return;
    }
    if (cleanItems.length === 0) {
      setFormError('Adicione pelo menos um sub-serviço ou actividade.');
      return;
    }
    if (cleanItems.length > 10) {
      setFormError('Cada serviço suporta no máximo 10 sub-serviços.');
      return;
    }

    const payload = {
      order: Math.max(1, Math.min(99, Number(form.order) || 1)),
      code: form.code.trim(),
      categoryTag: form.categoryTag.trim(),
      filterGroup: form.filterGroup,
      title: form.title.trim(),
      description: form.description.trim(),
      items: cleanItems,
      icon: form.icon,
      accentTone: form.accentTone,
      published: Boolean(form.published),
      featured: Boolean(form.featured),
    };

    const ok = editingService
      ? await onUpdateService(editingService.id, payload)
      : await onCreateService(payload);

    if (ok) {
      setFormOpen(false);
      setEditingService(null);
    }
  }

  async function handleTogglePublished(srv) {
    await onUpdateService(srv.id, {
      order: Number(srv.order) || 1,
      code: srv.code,
      categoryTag: srv.categoryTag,
      filterGroup: srv.filterGroup,
      title: srv.title,
      description: srv.description || '',
      items: Array.isArray(srv.items) && srv.items.length > 0 ? srv.items : [srv.title],
      icon: srv.icon || 'briefcase',
      accentTone: srv.accentTone || 'primary',
      published: !srv.published,
      featured: Boolean(srv.featured),
    });
  }

  async function handleToggleFeatured(srv) {
    await onUpdateService(srv.id, {
      order: Number(srv.order) || 1,
      code: srv.code,
      categoryTag: srv.categoryTag,
      filterGroup: srv.filterGroup,
      title: srv.title,
      description: srv.description || '',
      items: Array.isArray(srv.items) && srv.items.length > 0 ? srv.items : [srv.title],
      icon: srv.icon || 'briefcase',
      accentTone: srv.accentTone || 'primary',
      published: Boolean(srv.published),
      featured: !srv.featured,
    });
  }

  async function handleMove(srv, direction) {
    const idx = sortedServices.findIndex((s) => s.id === srv.id);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sortedServices.length) return;

    const reordered = [...sortedServices];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);

    const payload = reordered.map((item, position) => ({
      id: item.id,
      order: position + 1,
    }));
    await onReorderServices(payload);
  }

  async function handleConfirmDelete(id) {
    const ok = await onDeleteService(id);
    if (ok) {
      setConfirmDeleteId(null);
      if (editingService?.id === id) {
        setFormOpen(false);
        setEditingService(null);
      }
    }
  }

  const previewItems = form.items.map((it) => it.trim()).filter(Boolean);

  return (
    <section className="flex flex-col gap-gutter-lg">
      {/* Cabeçalho e Acções Principais */}
      <div className="flex items-start justify-between gap-gutter-md flex-wrap">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Gestão Dinâmica de Serviços
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Crie, edite, reordene ou publique as áreas de actuação apresentadas no website público e no formulário de orçamento.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm flex-wrap">
          <a
            href="/#servicos"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-sm hover:border-light-primary transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>Ver Secção Pública</span>
          </a>

          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Criar Serviço</span>
          </button>
        </div>
      </div>

      {/* Indicadores de Serviços */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Total Configurado</p>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            {stats.total}
          </p>
        </div>
        <div className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-verde-principal p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Publicados no Site</p>
          <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
            {stats.published}
          </p>
        </div>
        <div className="bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Ocultos / Rascunho</p>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            {stats.hidden}
          </p>
        </div>
        <div className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-cinza-escuro p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Em Destaque Horizontal</p>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            {stats.featured}
          </p>
        </div>
      </div>

      {/* Barra de Filtros e Pesquisa */}
      <div className="flex items-center justify-between gap-gutter-md flex-wrap bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-md shadow-sm">
        <div className="flex items-center gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant/50 flex-wrap">
          {[
            { id: 'all', label: `Todos (${sortedServices.length})` },
            { id: 'comercio', label: 'Comércio & Indústria' },
            { id: 'operacoes', label: 'Logística & Projectos' },
            { id: 'published', label: `Publicados (${stats.published})` },
            { id: 'hidden', label: `Ocultos (${stats.hidden})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded font-label text-label-sm cursor-pointer transition-colors ${
                filterMode === tab.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-gutter-sm flex-wrap flex-1 justify-end">
          <div className="relative flex items-center min-w-[220px] max-w-xs w-full">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar serviços..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-1.5 text-body-md text-light-on-surface"
            />
          </div>

          <div className="flex items-center gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant/50">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Vista em grelha"
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Vista em tabela"
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Formulário Completo de Criação / Edição + Pré-visualização ao Vivo */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface rounded-md border border-light-primary/40 p-gutter-lg shadow-md flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant/40 pb-3">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-light-primary" aria-hidden="true" />
              <h3 className="font-headline text-title-lg text-light-on-surface">
                {editingService
                  ? `Editar Serviço · ${editingService.code}`
                  : 'Criar Novo Serviço Dinâmico'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingService(null);
              }}
              aria-label="Fechar formulário"
              className="p-1.5 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded bg-light-error-container text-light-on-error-container px-4 py-2.5 text-body-md flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
            {/* Campos do Serviço */}
            <div className="xl:col-span-7 flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Ordem (1-99) *
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    required
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Código *
                  </span>
                  <input
                    type="text"
                    maxLength={16}
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="Ex.: 08"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Etiqueta Sector *
                  </span>
                  <input
                    type="text"
                    maxLength={80}
                    required
                    value={form.categoryTag}
                    onChange={(e) => setForm({ ...form, categoryTag: e.target.value })}
                    placeholder="Ex.: COMÉRCIO / LOGÍSTICA"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Título do Serviço *
                  </span>
                  <input
                    type="text"
                    maxLength={160}
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Ex.: Consultoria e Gestão de Projectos"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Categoria Filtro *
                  </span>
                  <select
                    value={form.filterGroup}
                    onChange={(e) => setForm({ ...form, filterGroup: e.target.value })}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                  >
                    <option value="comercio">Comércio &amp; Indústria</option>
                    <option value="operacoes">Logística &amp; Projectos</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Descrição Sumária (opcional — exibida em destaque e resumo)
                </span>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Descrição institucional complementar para este serviço..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                />
              </label>

              {/* Lista Dinâmica de Sub-serviços */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Sub-serviços / Competências ({form.items.length}/10) *
                  </span>
                  <button
                    type="button"
                    disabled={form.items.length >= 10}
                    onClick={addItemField}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adicionar Sub-serviço</span>
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {form.items.map((itemText, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant w-6 text-right tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        maxLength={200}
                        value={itemText}
                        onChange={(e) => updateItemAt(idx, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (form.items.length < 10) addItemField();
                          }
                        }}
                        placeholder="Ex.: Despacho e coordenação aduaneira"
                        className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-body-md"
                      />
                      <button
                        type="button"
                        onClick={() => removeItemField(idx)}
                        aria-label={`Remover sub-serviço ${idx + 1}`}
                        className="p-1.5 rounded text-light-on-surface-variant hover:text-light-error cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selector de Ícone Visual e Tom Visual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-1">
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Ícone do Serviço
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ICON_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        title={opt.label}
                        onClick={() => setForm({ ...form, icon: opt.id })}
                        className={`flex flex-col items-center justify-center gap-1 p-2 rounded border text-center cursor-pointer transition-colors ${
                          form.icon === opt.id
                            ? 'border-light-primary bg-light-primary-container text-light-on-primary-container'
                            : 'border-light-outline-variant/60 bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary/60'
                        }`}
                      >
                        <ServiceIcon name={opt.id} className="w-4 h-4" />
                        <span className="font-label text-[10px] leading-tight truncate w-full">
                          {opt.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Tom Visual do Cartão
                    </span>
                    <select
                      value={form.accentTone}
                      onChange={(e) => setForm({ ...form, accentTone: e.target.value })}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                    >
                      <option value="primary">Verde Principal</option>
                      <option value="secondary">Verde Secundário</option>
                      <option value="dark">Destaque Escuro</option>
                    </select>
                  </label>

                  <div className="flex flex-col gap-2.5 bg-light-surface-container-low rounded border border-light-outline-variant/40 p-3">
                    <label className="inline-flex items-center gap-2.5 font-label text-label-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.published}
                        onChange={(e) =>
                          setForm({ ...form, published: e.target.checked })
                        }
                      />
                      <span>Publicado no website público</span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 font-label text-label-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) =>
                          setForm({ ...form, featured: e.target.checked })
                        }
                      />
                      <span>Destaque Horizontal (faixa executiva)</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Pré-visualização ao Vivo do Cartão no Website Público */}
            <div className="xl:col-span-5 flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Pré-visualização no Website Público
              </span>

              {form.featured ? (
                <div className="bg-cinza-escuro text-branco rounded-md p-gutter-lg shadow-md flex flex-col gap-gutter-md">
                  <div className="flex items-start gap-gutter-md">
                    <span className="w-11 h-11 rounded bg-verde-principal text-branco inline-flex items-center justify-center shrink-0">
                      <ServiceIcon name={form.icon} className="w-5 h-5" />
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-verde-claro uppercase tracking-wider">
                        {form.code || '00'} · {form.categoryTag || 'SECTOR'}
                      </span>
                      <h4 className="font-headline text-title-lg text-branco">
                        {form.title || 'Título do Serviço'}
                      </h4>
                      <p className="font-body text-body-md text-verde-claro">
                        {form.description.trim() ||
                          (previewItems.length > 0
                            ? previewItems.join(' · ')
                            : 'Descrição ou sub-serviços integrados...')}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <span className="inline-flex items-center px-4 py-2 rounded bg-verde-claro text-light-on-primary-container font-label text-label-sm">
                      Propor Parceria
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  className={`bg-light-surface rounded-md border border-light-outline-variant/50 border-t-4 ${
                    form.accentTone === 'secondary'
                      ? 'border-t-verde-secundario'
                      : form.accentTone === 'dark'
                        ? 'border-t-cinza-escuro'
                        : 'border-t-verde-principal'
                  } p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md`}
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-label text-label-sm text-light-primary tracking-wider">
                          {form.code || '00'} · {form.categoryTag || 'SECTOR'}
                        </span>
                        <h4 className="font-headline text-title-lg text-light-on-surface mt-0.5">
                          {form.title || 'Título do Serviço'}
                        </h4>
                      </div>
                      <span className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                        <ServiceIcon name={form.icon} className="w-[22px] h-[22px]" />
                      </span>
                    </div>

                    {form.description.trim() && (
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {form.description.trim()}
                      </p>
                    )}

                    <ul className="flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant">
                      {(previewItems.length > 0
                        ? previewItems
                        : ['Sub-serviço de exemplo']
                      ).map((line, i) => (
                        <li key={i}>• {line}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary pt-gutter-sm border-t border-light-outline-variant/30">
                    <span>Solicitar proposta</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>
              )}

              <p className="font-body text-body-md text-light-on-surface-variant text-xs mt-1">
                Estado actual:{' '}
                <strong>{form.published ? 'Publicado no site' : 'Oculto (rascunho)'}</strong> ·
                Grupo: <strong>{GROUP_LABELS[form.filterGroup]}</strong> · Tom:{' '}
                <strong>{TONE_LABELS[form.accentTone]}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-light-outline-variant/30 pt-4">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingService(null);
              }}
              className="px-4 py-2 rounded border border-light-outline-variant text-body-md cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? 'A guardar...'
                : editingService
                  ? 'Actualizar Serviço'
                  : 'Publicar / Guardar Serviço'}
            </button>
          </div>
        </form>
      )}

      {/* Lista de Serviços (Vazio, Grelha ou Tabela) */}
      {filteredServices.length === 0 ? (
        <div className="bg-light-surface rounded-md border border-dashed border-light-outline-variant p-section-sm text-center flex flex-col items-center gap-3">
          <Wrench className="w-8 h-8 text-light-primary opacity-75" aria-hidden="true" />
          <p className="font-headline text-title-md text-light-on-surface">
            {sortedServices.length === 0
              ? 'Ainda não existem serviços configurados'
              : 'Nenhum serviço corresponde aos filtros aplicados'}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            {sortedServices.length === 0
              ? 'Crie a primeira área de actuação para a exibir automaticamente na página inicial e no formulário de orçamento.'
              : 'Ajuste o filtro ou a pesquisa acima, ou adicione um novo serviço.'}
          </p>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Criar Serviço</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {filteredServices.map((srv) => {
            const globalIndex = sortedServices.findIndex((s) => s.id === srv.id);
            const isFirst = globalIndex <= 0;
            const isLast = globalIndex === sortedServices.length - 1;

            return (
              <article
                key={srv.id}
                className={`bg-light-surface rounded-md border ${
                  srv.published
                    ? 'border-light-outline-variant/40'
                    : 'border-dashed border-light-outline/60 opacity-85'
                } border-t-4 ${
                  srv.accentTone === 'secondary'
                    ? 'border-t-verde-secundario'
                    : srv.accentTone === 'dark'
                      ? 'border-t-cinza-escuro'
                      : 'border-t-verde-principal'
                } p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-label text-label-sm text-light-primary">
                          #{srv.order} · {srv.code} · {srv.categoryTag}
                        </span>
                      </div>
                      <h3 className="font-headline text-title-lg text-light-on-surface mt-0.5">
                        {srv.title}
                      </h3>
                    </div>
                    <span className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                      <ServiceIcon name={srv.icon} className="w-5 h-5" />
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant font-label text-[11px]">
                      {GROUP_LABELS[srv.filterGroup] || srv.filterGroup}
                    </span>
                    {srv.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cinza-escuro text-verde-claro font-label text-[11px]">
                        <Star className="w-3 h-3" aria-hidden="true" />
                        <span>Destaque</span>
                      </span>
                    )}
                  </div>

                  {srv.description && (
                    <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                      {srv.description}
                    </p>
                  )}

                  <ul className="flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant">
                    {(srv.items || []).map((line, i) => (
                      <li key={i}>• {line}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-gutter-sm border-t border-light-outline-variant/30 flex flex-col gap-2">
                  {confirmDeleteId === srv.id ? (
                    <div className="rounded bg-light-error-container text-light-on-error-container p-2.5 flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm">
                        Eliminar este serviço?
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded bg-light-surface text-light-on-surface font-label text-label-sm cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleConfirmDelete(srv.id)}
                          className="px-2.5 py-1 rounded bg-light-error text-branco font-label text-label-sm cursor-pointer"
                        >
                          Confirmar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleTogglePublished(srv)}
                          className={`inline-flex items-center gap-1 font-label text-label-sm cursor-pointer ${
                            srv.published
                              ? 'text-light-primary'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {srv.published ? (
                            <>
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Publicado</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Oculto</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleFeatured(srv)}
                          title={
                            srv.featured
                              ? 'Remover do destaque horizontal'
                              : 'Promover a destaque horizontal'
                          }
                          className={`p-1 rounded cursor-pointer ${
                            srv.featured
                              ? 'text-light-primary bg-light-primary-container'
                              : 'text-light-on-surface-variant hover:text-light-primary'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={saving || isFirst}
                          onClick={() => handleMove(srv, 'up')}
                          aria-label={`Mover ${srv.title} para cima`}
                          className="p-1 rounded border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-primary disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={saving || isLast}
                          onClick={() => handleMove(srv, 'down')}
                          aria-label={`Mover ${srv.title} para baixo`}
                          className="p-1 rounded border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-primary disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(srv)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded font-label text-label-sm text-light-primary hover:bg-light-primary-container/50 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(srv.id)}
                          aria-label={`Eliminar ${srv.title}`}
                          className="p-1 rounded text-light-error hover:bg-light-error-container/50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-light-surface rounded-md border border-light-outline-variant/50 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant/50">
              <tr>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Ordem / Cód.
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Área de Serviço
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Grupo
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                  Itens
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
              {filteredServices.map((srv) => {
                const globalIndex = sortedServices.findIndex((s) => s.id === srv.id);
                const isFirst = globalIndex <= 0;
                const isLast = globalIndex === sortedServices.length - 1;

                return (
                  <tr key={srv.id}>
                    <td className="px-gutter-md py-3 tabular-nums whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          #{srv.order}
                        </span>
                        <span className="font-medium">{srv.code}</span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                          <ServiceIcon name={srv.icon} className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="font-medium text-light-on-surface">{srv.title}</p>
                          <p className="font-label text-[11px] text-light-on-surface-variant">
                            {srv.categoryTag}
                            {srv.featured ? ' · Destaque Horizontal' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      {GROUP_LABELS[srv.filterGroup] || srv.filterGroup}
                    </td>
                    <td className="px-gutter-md py-3 tabular-nums text-light-on-surface-variant">
                      {(srv.items || []).length}
                    </td>
                    <td className="px-gutter-md py-3 font-label text-label-sm whitespace-nowrap">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleTogglePublished(srv)}
                        className={`inline-flex items-center gap-1 cursor-pointer ${
                          srv.published
                            ? 'text-light-primary hover:underline'
                            : 'text-light-on-surface-variant hover:underline'
                        }`}
                      >
                        {srv.published ? (
                          <>
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Publicado</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Oculto</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                      {confirmDeleteId === srv.id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded border border-light-outline-variant font-label text-label-sm cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleConfirmDelete(srv.id)}
                            className="px-2 py-1 rounded bg-light-error text-branco font-label text-label-sm cursor-pointer"
                          >
                            Confirmar
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={saving || isFirst}
                            onClick={() => handleMove(srv, 'up')}
                            aria-label={`Mover ${srv.title} para cima`}
                            className="p-1 rounded border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-primary disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={saving || isLast}
                            onClick={() => handleMove(srv, 'down')}
                            aria-label={`Mover ${srv.title} para baixo`}
                            className="p-1 rounded border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-primary disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(srv)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(srv.id)}
                            aria-label={`Eliminar ${srv.title}`}
                            className="p-1 rounded text-light-error hover:opacity-80 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
