'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Contact,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  Phone,
  Plus,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAdminAuth } from './AdminAuthProvider';
import AdminServicesPanel from './AdminServicesPanel';
import {
  CompanyPanel,
  ContactsConfigPanel,
  MediaPanel,
  PagesPanel,
  ProjectsPanel,
  SeoPanel,
  SettingsPanel,
  SocialsPanel,
  UsersPanel,
} from './AdminPanels';

const STATUS_LABELS = {
  nova: 'Nova',
  tratamento: 'Em tratamento',
  respondida: 'Respondida',
  arquivada: 'Arquivada',
};

const NAV_GROUPS = [
  {
    title: 'Visão Geral',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Conteúdo & Portfólio',
    items: [
      { id: 'empresa', label: 'Gestão da Empresa', icon: Building2 },
      { id: 'paginas', label: 'Gestão de Páginas', icon: FileText },
      { id: 'servicos', label: 'Gestão de Serviços', icon: Wrench },
      { id: 'projectos', label: 'Gestão de Projectos', icon: FolderKanban },
      { id: 'imagens', label: 'Gestão de Imagens', icon: ImageIcon },
    ],
  },
  {
    title: 'Comunicação & Leads',
    items: [
      { id: 'mensagens', label: 'Mensagens Recebidas', icon: Inbox },
      { id: 'contactos', label: 'Contactos', icon: Contact },
      { id: 'redes', label: 'Redes Sociais', icon: Share2 },
    ],
  },
  {
    title: 'Sistema & Segurança',
    items: [
      { id: 'seo', label: 'SEO', icon: Search },
      { id: 'configuracoes', label: 'Configurações', icon: Settings },
      { id: 'utilizadores', label: 'Utilizadores', icon: Users },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function AdminClient() {
  const router = useRouter();
  const {
    authReady,
    authorizedUser,
    getFreshIdToken,
    signInAdmin,
    signOutAdmin,
  } = useAdminAuth();

  // CMS & UI state
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [cmsData, setCmsData] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ type: '', text: '' });

  // Messages filter & split-pane inspector
  const [msgFilter, setMsgFilter] = useState('todas');
  const [msgServiceFilter, setMsgServiceFilter] = useState('todos');
  const [msgSearch, setMsgSearch] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('nova');

  // Services quick-create trigger from Dashboard
  const [servicesPanelKey, setServicesPanelKey] = useState(0);
  const [openServiceCreateOnMount, setOpenServiceCreateOnMount] = useState(false);

  function showToast(text, type = 'success') {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev.text === text ? { type: '', text: '' } : prev));
    }, 3500);
  }

  const buildAdminHeaders = useCallback(async (includeJson = false) => {
    const headers = { 'X-Requested-With': 'AMN-Admin' };
    if (includeJson) {
      headers['Content-Type'] = 'application/json';
    }
    const idToken = await getFreshIdToken();
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }
    return headers;
  }, [getFreshIdToken]);

  const loadOverview = useCallback(async () => {
    const headers = await buildAdminHeaders(false);
    const res = await fetch('/api/admin/overview', {
      headers,
      cache: 'no-store',
    });
    if (res.status === 401) {
      router.replace('/admin/login');
      return;
    }
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Falha ao carregar dados administrativos.');
    }
    const data = await res.json();
    setCmsData(data);
    setLoadError('');
  }, [buildAdminHeaders, router]);

  useEffect(() => {
    if (!authReady) return;
    if (!authorizedUser) {
      router.replace('/admin/login');
      return;
    }

    let active = true;
    async function fetchInitial() {
      try {
        const headers = await buildAdminHeaders(false);
        if (!active) return;
        const res = await fetch('/api/admin/overview', {
          headers,
          cache: 'no-store',
        });
        if (res.status === 401) {
          if (active) router.replace('/admin/login');
          return;
        }
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Falha ao carregar dados administrativos.');
        }
        const data = await res.json();
        if (active) {
          setCmsData(data);
          setLoadError('');
        }
      } catch (err) {
        if (active) setLoadError(err.message || 'Erro ao carregar o painel.');
      } finally {
        if (active) setLoadingOverview(false);
      }
    }
    fetchInitial();

    return () => {
      active = false;
    };
  }, [authReady, authorizedUser, buildAdminHeaders, router]);

  async function handleLogout() {
    setCmsData(null);
    setSelectedMessage(null);
    await signOutAdmin();
    router.replace('/admin/login');
  }

  async function apiRequest(url, method, body) {
    setSaving(true);
    try {
      const headers = await buildAdminHeaders(true);
      const res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      if (res.status === 401) {
        router.replace('/admin/login');
        return null;
      }
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Erro ao executar operação.', 'error');
        return null;
      }
      await loadOverview();
      return data;
    } catch {
      showToast('Erro de ligação ao servidor.', 'error');
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function saveCompany(patch) {
    const res = await apiRequest('/api/admin/company', 'PATCH', patch);
    if (res) showToast('Dados actualizados com sucesso.');
  }

  async function savePage(slug, payload) {
    const res = await apiRequest(`/api/admin/pages/${encodeURIComponent(slug)}`, 'PATCH', payload);
    if (res) showToast('Configuração da página actualizada.');
  }

  async function saveMedia(item) {
    const res = await apiRequest('/api/admin/media', 'PATCH', item);
    if (res) showToast('Imagem actualizada com sucesso.');
  }

  async function saveSocials(socials) {
    const res = await apiRequest('/api/admin/socials', 'PUT', { socials });
    if (res) showToast('Redes sociais guardadas.');
  }

  async function saveSettings(patch) {
    const res = await apiRequest('/api/admin/settings', 'PATCH', patch);
    if (res) showToast('Configurações guardadas com sucesso.');
  }

  async function createProjectHandler(payload) {
    const res = await apiRequest('/api/admin/projects', 'POST', payload);
    if (res) {
      showToast('Projecto adicionado.');
      return true;
    }
    return false;
  }

  async function updateProjectHandler(id, payload) {
    const res = await apiRequest(`/api/admin/projects/${id}`, 'PATCH', payload);
    if (res) {
      showToast('Projecto actualizado.');
      return true;
    }
    return false;
  }

  async function deleteProjectHandler(id) {
    const res = await apiRequest(`/api/admin/projects/${id}`, 'DELETE');
    if (res) showToast('Projecto eliminado.');
  }

  async function createServiceHandler(payload) {
    const res = await apiRequest('/api/admin/services', 'POST', payload);
    if (res) {
      showToast('Serviço criado e sincronizado com o website.');
      return true;
    }
    return false;
  }

  async function updateServiceHandler(id, payload) {
    const res = await apiRequest(`/api/admin/services/${encodeURIComponent(id)}`, 'PATCH', payload);
    if (res) {
      showToast('Serviço actualizado.');
      return true;
    }
    return false;
  }

  async function deleteServiceHandler(id) {
    const res = await apiRequest(`/api/admin/services/${encodeURIComponent(id)}`, 'DELETE');
    if (res) {
      showToast('Serviço eliminado do website.');
      return true;
    }
    return false;
  }

  async function reorderServicesHandler(items) {
    const res = await apiRequest('/api/admin/services/reorder', 'PATCH', { items });
    if (res) {
      showToast('Ordem dos serviços actualizada.');
      return true;
    }
    return false;
  }

  async function handleMessageUpdate(customStatus) {
    if (!selectedMessage) return;
    const nextStatus = customStatus || statusDraft;
    const res = await apiRequest(
      `/api/admin/messages/${selectedMessage.id}`,
      'PATCH',
      { status: nextStatus, internalNote: noteDraft }
    );
    if (res) {
      setSelectedMessage(res.message);
      setStatusDraft(res.message.status);
      showToast('Estado da mensagem actualizado.');
    }
  }

  async function handleMessageDelete(id) {
    const res = await apiRequest(`/api/admin/messages/${id}`, 'DELETE');
    if (res) {
      if (selectedMessage?.id === id) setSelectedMessage(null);
      showToast('Mensagem eliminada.');
    }
  }

  function exportMessagesCsv(list) {
    const headers = ['ID', 'Nome', 'Empresa', 'Email', 'Telefone', 'Serviço', 'Assunto', 'Estado', 'Data'];
    const escape = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = list.map((m) =>
      [
        m.id,
        m.fullName,
        m.company,
        m.email,
        m.phone,
        m.service,
        m.subject,
        STATUS_LABELS[m.status] || m.status,
        new Date(m.createdAt).toISOString().slice(0, 10),
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `amn-mensagens-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function createUserHandler(payload) {
    const res = await apiRequest('/api/admin/users', 'POST', payload);
    if (res) {
      showToast('Acesso autorizado por email.');
      return true;
    }
    return false;
  }

  async function toggleUserActiveHandler(u, kind = 'user') {
    const id = kind === 'invite' ? u.email : u.uid || u.id;
    const res = await apiRequest(
      `/api/admin/users/${encodeURIComponent(id)}?kind=${kind}`,
      'PATCH',
      { active: !u.active }
    );
    if (res) showToast('Estado de acesso actualizado.');
  }

  async function changeUserRoleHandler(u, role, kind = 'user') {
    const id = kind === 'invite' ? u.email : u.uid || u.id;
    const res = await apiRequest(
      `/api/admin/users/${encodeURIComponent(id)}?kind=${kind}`,
      'PATCH',
      { role }
    );
    if (res) showToast('Função do utilizador actualizada.');
  }

  async function deleteUserHandler(id, kind = 'user') {
    const res = await apiRequest(
      `/api/admin/users/${encodeURIComponent(id)}?kind=${kind}`,
      'DELETE'
    );
    if (res) showToast('Registo removido.');
  }

  if (!authReady || loadingOverview || !authorizedUser || !cmsData) {
    return (
      <div className="min-h-screen bg-cinza-escuro flex flex-col items-center justify-center p-6 text-center gap-4">
        {loadError ? (
          <div className="max-w-md bg-light-surface rounded-md p-6 border border-light-outline-variant/40 flex flex-col gap-3">
            <p className="font-headline text-title-md text-light-error">{loadError}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer self-center"
            >
              Voltar ao Login
            </button>
          </div>
        ) : (
          <p className="font-label text-label-lg text-verde-claro">
            A verificar sessão segura do painel...
          </p>
        )}
      </div>
    );
  }

  const currentUser = cmsData.currentUser || authorizedUser;

  const messages = cmsData.messages || [];
  const services = cmsData.services || [];
  const projects = cmsData.projects || [];

  const statusCounts = {
    nova: messages.filter((m) => m.status === 'nova').length,
    tratamento: messages.filter((m) => m.status === 'tratamento').length,
    respondida: messages.filter((m) => m.status === 'respondida').length,
    arquivada: messages.filter((m) => m.status === 'arquivada').length,
  };
  const newMessagesCount = statusCounts.nova;
  const publishedProjectsCount = projects.filter((p) => p.published).length;
  const publishedServicesCount = services.filter((s) => s.published).length;
  const handledRate =
    messages.length > 0
      ? Math.round(
          ((statusCounts.respondida + statusCounts.tratamento + statusCounts.arquivada) /
            messages.length) *
            100
        )
      : 100;

  // Messages per service area (for analytics chart)
  const serviceMessageStats = services.map((srv) => ({
    title: srv.title,
    code: srv.code,
    count: messages.filter((m) => m.service === srv.title).length,
  }));
  const maxServiceMsgCount = Math.max(
    1,
    ...serviceMessageStats.map((s) => s.count)
  );

  // Global search results
  const gq = globalQuery.trim().toLowerCase();
  const quickSearchMatches = gq
    ? [
        ...messages
          .filter(
            (m) =>
              m.fullName.toLowerCase().includes(gq) ||
              m.subject.toLowerCase().includes(gq) ||
              m.service.toLowerCase().includes(gq)
          )
          .slice(0, 3)
          .map((m) => ({
            type: 'Mensagem',
            label: `${m.fullName} — ${m.subject}`,
            action: () => {
              setSelectedMessage(m);
              setStatusDraft(m.status);
              setNoteDraft(m.internalNote || '');
              setActiveTab('mensagens');
              setGlobalQuery('');
            },
          })),
        ...services
          .filter((s) => s.title.toLowerCase().includes(gq))
          .slice(0, 3)
          .map((s) => ({
            type: 'Serviço',
            label: `${s.code} · ${s.title}`,
            action: () => {
              setActiveTab('servicos');
              setGlobalQuery('');
            },
          })),
        ...projects
          .filter((p) => p.title.toLowerCase().includes(gq))
          .slice(0, 2)
          .map((p) => ({
            type: 'Projecto',
            label: p.title,
            action: () => {
              setActiveTab('projectos');
              setGlobalQuery('');
            },
          })),
      ]
    : [];

  const filteredMessages = messages.filter((m) => {
    const matchesStatus = msgFilter === 'todas' || m.status === msgFilter;
    const matchesService =
      msgServiceFilter === 'todos' || m.service === msgServiceFilter;
    const q = msgSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.company.toLowerCase().includes(q) ||
      m.service.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q);
    return matchesStatus && matchesService && matchesSearch;
  });

  const activeNavObj = ALL_NAV_ITEMS.find((n) => n.id === activeTab);

  return (
    <div className="bg-light-surface-container-low text-light-on-surface font-body antialiased min-h-screen flex flex-col lg:flex-row">
      {/* MENU LATERAL PRIVADO (/admin) */}
      <aside className="w-full lg:w-[272px] bg-cinza-escuro text-verde-claro shrink-0 lg:min-h-screen flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-light-outline/25">
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-9 h-9 rounded bg-verde-principal flex items-center justify-center shrink-0">
                <span className="font-display font-bold text-base text-branco">A</span>
              </div>
              <div>
                <p className="font-headline text-title-md text-branco leading-none">
                  AMN Admin
                </p>
                <p className="font-label text-label-sm text-verde-claro mt-1">
                  /admin · Gestão CMS
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Alternar menu"
              className="lg:hidden p-2 rounded border border-light-outline/40 text-branco"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          <nav
            aria-label="Menu administrativo"
            className={`${
              mobileNavOpen ? 'flex' : 'hidden'
            } lg:flex flex-col gap-gutter-md`}
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-1">
                <span className="px-3 pb-1 font-label text-label-sm text-verde-claro/60">
                  {group.title}
                </span>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setOpenServiceCreateOnMount(false);
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex items-center justify-between gap-gutter-sm px-3 py-2 rounded text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-verde-principal text-branco font-label text-label-lg py-2.5'
                          : 'text-verde-claro hover:bg-light-outline/20 font-body text-body-md'
                      }`}
                    >
                      <span className="flex items-center gap-gutter-sm min-w-0">
                        <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'mensagens' && newMessagesCount > 0 && (
                        <span className="px-2 py-0.5 rounded bg-verde-claro text-light-on-primary-container font-label text-label-sm tabular-nums shrink-0">
                          {newMessagesCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="p-gutter-lg border-t border-light-outline/25 flex flex-col gap-3">
          <div className="px-3 py-2 rounded bg-light-outline/15 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-verde-principal text-branco font-headline text-label-lg flex items-center justify-center shrink-0">
              {(currentUser?.name || 'A').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-sm text-branco truncate">
                {currentUser?.name || 'Administrador'}
              </p>
              <p className="font-body text-label-sm text-verde-claro/75 truncate">
                {currentUser?.role || 'ADMIN'}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="w-full flex items-center gap-gutter-sm px-3 py-2 rounded text-verde-claro hover:bg-light-outline/20 font-body text-body-md"
          >
            <ExternalLink className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Ver Website Público</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-gutter-sm px-3 py-2 rounded text-verde-claro hover:bg-light-outline/20 font-label text-label-lg cursor-pointer"
          >
            <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Terminar Sessão</span>
          </button>
        </div>
      </aside>

      {/* ÁREA DE TRABALHO ADMINISTRATIVA */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface border-b border-light-outline-variant/40 px-gutter-xl min-h-16 py-3 flex items-center justify-between gap-gutter-md flex-wrap sticky top-0 z-30">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              AMN CMS
            </span>
            <span aria-hidden="true" className="text-light-outline-variant">
              /
            </span>
            <h1 className="font-headline text-title-lg text-light-on-surface">
              {activeNavObj?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-gutter-md flex-wrap">
            {/* Global Search */}
            <div className="relative">
              <div className="flex items-center">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="Pesquisa rápida no CMS..."
                  className="w-56 sm:w-64 rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-1.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
              {quickSearchMatches.length > 0 && (
                <div className="absolute right-0 mt-1 w-80 bg-light-surface rounded-md border border-light-outline-variant shadow-lg z-40 divide-y divide-light-outline-variant/30">
                  {quickSearchMatches.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={item.action}
                      className="w-full text-left px-3 py-2.5 hover:bg-light-surface-container-low flex flex-col gap-0.5 cursor-pointer"
                    >
                      <span className="font-label text-label-sm text-light-primary">
                        {item.type}
                      </span>
                      <span className="font-body text-body-md text-light-on-surface truncate">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center gap-2 text-label-sm font-label">
              <Lock className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              <span className="text-light-primary">Sessão Protegida</span>
              <span aria-hidden="true" className="text-light-outline-variant">
                ·
              </span>
              <ShieldCheck className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              <span className="text-light-on-surface">
                {cmsData.storageMode === 'mysql-prisma' ? 'MySQL + Prisma' : 'Bairro Matola A'}
              </span>
            </div>
          </div>
        </header>

        <main className="p-gutter-xl flex-1 flex flex-col gap-gutter-xl">
          {currentUser?.authMethod === 'company-credentials' && !currentUser?.firebaseLinked && (
            <div className="rounded-md border border-light-primary/30 bg-light-primary-container/60 text-light-on-primary-container px-gutter-md py-3 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2.5 text-body-md">
                <ShieldCheck className="w-5 h-5 shrink-0 text-light-primary" aria-hidden="true" />
                <span>
                  Sessão da empresa activa. Para gravar alterações protegidas directamente no Cloud Firestore, associe a conta Google autorizada.
                </span>
              </div>
              <button
                type="button"
                onClick={() => signInAdmin()}
                className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary transition-colors cursor-pointer whitespace-nowrap"
              >
                Verificar Google Auth
              </button>
            </div>
          )}

          <AnimatePresence>
            {toast.text && (
              <motion.div
                key={toast.text}
                role="status"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={`rounded px-gutter-md py-3 text-body-md flex items-center gap-2 border ${
                  toast.type === 'error'
                    ? 'bg-light-error-container text-light-on-error-container border-light-error/30'
                    : 'bg-light-primary-container text-light-on-primary-container border-light-primary/30'
                }`}
              >
                {toast.type === 'error' ? (
                  <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}
                <span>{toast.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-gutter-xl"
          >
            {/* PAINEL: DASHBOARD EXECUTIVO */}
            {activeTab === 'dashboard' && (
              <section className="flex flex-col gap-gutter-xl">
                {/* Command Header */}
                <div className="bg-cinza-escuro text-branco rounded-md p-gutter-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm uppercase tracking-widest text-verde-claro">
                      Centro de Comando · AMN Soluções Integradas, LDA
                    </span>
                    <h2 className="font-headline text-headline-md text-branco">
                      Bem-vindo, {currentUser?.name || 'Administrador'}
                    </h2>
                    <p className="font-body text-body-md text-verde-claro/90 max-w-2xl">
                      Supervisione pedidos de orçamento, unidades de negócio, portfólio de projectos e presença institucional em tempo real.
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-sm flex-wrap shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenServiceCreateOnMount(true);
                        setServicesPanelKey((prev) => prev + 1);
                        setActiveTab('servicos');
                      }}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-verde-principal text-branco font-label text-label-sm hover:bg-light-secondary cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Novo Serviço</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('projectos')}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-verde-claro text-light-on-primary-container font-label text-label-sm hover:bg-branco cursor-pointer whitespace-nowrap"
                    >
                      <FolderKanban className="w-4 h-4" aria-hidden="true" />
                      <span>Gerir Projectos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('mensagens')}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded border border-verde-claro/50 text-branco font-label text-label-sm hover:bg-verde-principal/40 cursor-pointer whitespace-nowrap"
                    >
                      <Inbox className="w-4 h-4" aria-hidden="true" />
                      <span>Caixa de Entrada</span>
                    </button>
                  </div>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                  <article className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-verde-principal p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Total de Mensagens
                      </span>
                      <span className="w-9 h-9 rounded bg-light-surface-container text-light-on-surface inline-flex items-center justify-center shrink-0">
                        <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                        {messages.length}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant mt-1 tabular-nums">
                        {statusCounts.respondida} respondidas · {statusCounts.tratamento} em curso
                      </p>
                    </div>
                  </article>

                  <article className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-verde-secundario p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-light-primary uppercase">
                        Mensagens Novas
                      </span>
                      <span className="w-9 h-9 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
                        <MailOpen className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                        {newMessagesCount}
                      </p>
                      <p className="font-body text-label-sm text-light-primary mt-1 tabular-nums">
                        Taxa de triagem: {handledRate}%
                      </p>
                    </div>
                  </article>

                  <article className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-light-primary p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Unidades de Serviço
                      </span>
                      <span className="w-9 h-9 rounded bg-light-surface-container text-light-on-surface inline-flex items-center justify-center shrink-0">
                        <Wrench className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                        {publishedServicesCount} / {services.length}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant mt-1">
                        Áreas activas no portal
                      </p>
                    </div>
                  </article>

                  <article className="bg-light-surface rounded-md border border-light-outline-variant/40 border-t-4 border-t-light-outline p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Portfólio Publicado
                      </span>
                      <span className="w-9 h-9 rounded bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center shrink-0">
                        <FolderKanban className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                        {publishedProjectsCount}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant mt-1 tabular-nums">
                        {projects.length} total registados
                      </p>
                    </div>
                  </article>
                </div>

                {/* Analytics Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                  {/* Chart 1: Requests by Service Area */}
                  <div className="lg:col-span-7 bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-headline text-title-lg text-light-on-surface">
                          Procura por Área de Actuação
                        </h3>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          Distribuição dos pedidos de orçamento recebidos por unidade operacional
                        </p>
                      </div>
                      <BarChart3 className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                    </div>

                    <div className="flex flex-col gap-3 pt-1">
                      {serviceMessageStats.map((item) => {
                        const pct = Math.round(
                          (item.count / maxServiceMsgCount) * 100
                        );
                        return (
                          <button
                            key={item.code}
                            type="button"
                            onClick={() => {
                              setMsgServiceFilter(item.title);
                              setMsgFilter('todas');
                              setActiveTab('mensagens');
                            }}
                            className="flex flex-col gap-1 text-left group cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-label-sm font-label">
                              <span className="text-light-on-surface group-hover:text-light-primary transition-colors">
                                {item.code} · {item.title}
                              </span>
                              <span className="tabular-nums text-light-on-surface-variant">
                                {item.count} {item.count === 1 ? 'pedido' : 'pedidos'}
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-sm bg-light-surface-container overflow-hidden">
                              <div
                                className="h-full bg-verde-principal group-hover:bg-verde-secundario transition-all duration-300"
                                style={{ width: `${item.count > 0 ? Math.max(pct, 8) : 0}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chart 2: Pipeline de Estados & Prontidão */}
                  <div className="lg:col-span-5 bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h3 className="font-headline text-title-lg text-light-on-surface">
                            Pipeline de Atendimento
                          </h3>
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            Estado actual das solicitações comerciais
                          </p>
                        </div>
                        <TrendingUp className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                      </div>

                      {/* Segmented proportional bar */}
                      <div className="w-full h-4 rounded-sm overflow-hidden flex bg-light-surface-container">
                        {[
                          { key: 'nova', color: 'bg-verde-secundario' },
                          { key: 'tratamento', color: 'bg-verde-principal' },
                          { key: 'respondida', color: 'bg-cinza-escuro' },
                          { key: 'arquivada', color: 'bg-light-outline-variant' },
                        ].map((seg) => {
                          const count = statusCounts[seg.key];
                          const widthPct =
                            messages.length > 0 ? (count / messages.length) * 100 : 0;
                          if (widthPct <= 0) return null;
                          return (
                            <div
                              key={seg.key}
                              className={`${seg.color} h-full`}
                              style={{ width: `${widthPct}%` }}
                              title={`${STATUS_LABELS[seg.key]}: ${count}`}
                            />
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-gutter-sm">
                        {[
                          { key: 'nova', dot: 'bg-verde-secundario' },
                          { key: 'tratamento', dot: 'bg-verde-principal' },
                          { key: 'respondida', dot: 'bg-cinza-escuro' },
                          { key: 'arquivada', dot: 'bg-light-outline-variant' },
                        ].map((st) => (
                          <button
                            key={st.key}
                            type="button"
                            onClick={() => {
                              setMsgFilter(st.key);
                              setMsgServiceFilter('todos');
                              setActiveTab('mensagens');
                            }}
                            className="p-3 rounded border border-light-outline-variant/40 bg-light-surface-container-low hover:border-light-primary text-left flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="inline-flex items-center gap-2 font-label text-label-sm text-light-on-surface">
                              <span className={`w-2.5 h-2.5 rounded-sm ${st.dot}`} />
                              <span>{STATUS_LABELS[st.key]}</span>
                            </span>
                            <span className="font-headline text-title-md tabular-nums text-light-on-surface">
                              {statusCounts[st.key]}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-gutter-md border-t border-light-outline-variant/40 flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Protecção Anti-Spam
                      </span>
                      <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {cmsData.settings?.antiSpamEnabled ? 'Activa' : 'Desactivada'}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Últimas Mensagens + Checklist Operacional */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                  <div className="lg:col-span-8 flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-md">
                      <h2 className="font-headline text-title-lg text-light-on-surface">
                        Últimas Mensagens Recebidas
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('mensagens')}
                        className="font-label text-label-sm text-light-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Abrir caixa completa</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="bg-light-surface rounded-md border border-light-outline-variant/50 overflow-x-auto shadow-sm">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-light-surface-container-low border-b border-light-outline-variant/50">
                          <tr>
                            <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                              Remetente
                            </th>
                            <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                              Serviço
                            </th>
                            <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                              Data
                            </th>
                            <th className="px-gutter-md py-3 font-label text-label-sm uppercase text-light-on-surface-variant">
                              Estado
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant/30">
                          {messages.slice(0, 5).map((msg) => (
                            <tr
                              key={msg.id}
                              onClick={() => {
                                setSelectedMessage(msg);
                                setStatusDraft(msg.status);
                                setNoteDraft(msg.internalNote || '');
                                setActiveTab('mensagens');
                              }}
                              className="hover:bg-light-surface-container-low/60 cursor-pointer"
                            >
                              <td className="px-gutter-md py-3 text-body-md text-light-on-surface font-medium">
                                {msg.fullName}
                                {msg.company ? ` · ${msg.company}` : ''}
                              </td>
                              <td className="px-gutter-md py-3 text-body-md text-light-on-surface-variant">
                                {msg.service}
                              </td>
                              <td className="px-gutter-md py-3 text-body-md text-light-on-surface-variant tabular-nums">
                                {new Date(msg.createdAt).toLocaleDateString('pt-PT', {
                                  day: '2-digit',
                                  month: 'short',
                                })}
                              </td>
                              <td className="px-gutter-md py-3 font-label text-label-sm text-light-primary">
                                {STATUS_LABELS[msg.status] || msg.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="lg:col-span-4 bg-light-surface rounded-md border border-light-outline-variant/40 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      Prontidão do Portal
                    </h2>
                    <ul className="flex flex-col gap-3 text-body-md text-light-on-surface-variant">
                      <li className="flex items-center justify-between gap-2">
                        <span>Identidade &amp; Missão</span>
                        <span className="font-label text-label-sm text-light-primary">
                          Configurado
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Áreas de Serviço</span>
                        <span className="font-label text-label-sm text-light-primary tabular-nums">
                          {publishedServicesCount} activas
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Galeria de Projectos</span>
                        <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                          {publishedProjectsCount > 0
                            ? `${publishedProjectsCount} publicados`
                            : 'A aguardar obras'}
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Metadados SEO</span>
                        <span className="font-label text-label-sm text-light-primary">
                          Optimizado
                        </span>
                      </li>
                    </ul>
                    <button
                      type="button"
                      onClick={() => setActiveTab('empresa')}
                      className="mt-2 w-full py-2 rounded border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer"
                    >
                      Rever Conteúdos Institucionais
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* PAINEL: GESTÃO DE SERVIÇOS */}
            {activeTab === 'servicos' && (
              <AdminServicesPanel
                key={servicesPanelKey}
                services={services}
                saving={saving}
                initialOpenCreate={openServiceCreateOnMount}
                onCreateService={createServiceHandler}
                onUpdateService={updateServiceHandler}
                onDeleteService={deleteServiceHandler}
                onReorderServices={reorderServicesHandler}
              />
            )}

            {/* PAINEL: MENSAGENS RECEBIDAS (SPLIT-PANE INBOX) */}
            {activeTab === 'mensagens' && (
              <section className="flex flex-col gap-gutter-lg">
                <div className="flex items-center justify-between gap-gutter-md flex-wrap">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      Caixa de Entrada Comercial
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                      Triagem, resposta rápida e exportação de pedidos de orçamento.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={msgServiceFilter}
                      onChange={(e) => setMsgServiceFilter(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 text-body-md text-light-on-surface"
                    >
                      <option value="todos">Todos os serviços</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.code} — {s.title}
                        </option>
                      ))}
                    </select>

                    <input
                      type="search"
                      value={msgSearch}
                      onChange={(e) => setMsgSearch(e.target.value)}
                      placeholder="Pesquisar..."
                      className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 text-body-md text-light-on-surface"
                    />

                    <button
                      type="button"
                      onClick={() => exportMessagesCsv(filteredMessages)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-sm hover:border-light-primary cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Exportar CSV</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-light-surface p-1 rounded border border-light-outline-variant/60 self-start flex-wrap">
                  {[
                    { id: 'todas', label: `Todas (${messages.length})` },
                    { id: 'nova', label: `Nova (${statusCounts.nova})` },
                    { id: 'tratamento', label: `Em tratamento (${statusCounts.tratamento})` },
                    { id: 'respondida', label: `Respondida (${statusCounts.respondida})` },
                    { id: 'arquivada', label: `Arquivada (${statusCounts.arquivada})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMsgFilter(tab.id)}
                      className={`px-3 py-1.5 rounded font-label text-label-sm whitespace-nowrap cursor-pointer ${
                        msgFilter === tab.id
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                  {/* Left: Messages List */}
                  <div className="lg:col-span-7 bg-light-surface rounded-md border border-light-outline-variant/50 overflow-hidden shadow-sm">
                    <div className="divide-y divide-light-outline-variant/30">
                      {filteredMessages.length === 0 ? (
                        <div className="p-8 text-center text-body-md text-light-on-surface-variant">
                          Nenhuma mensagem encontrada para os filtros aplicados.
                        </div>
                      ) : (
                        filteredMessages.map((msg) => {
                          const isSelected = selectedMessage?.id === msg.id;
                          return (
                            <button
                              key={msg.id}
                              type="button"
                              onClick={() => {
                                setSelectedMessage(msg);
                                setStatusDraft(msg.status);
                                setNoteDraft(msg.internalNote || '');
                              }}
                              className={`w-full text-left p-4 flex flex-col gap-1.5 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-light-surface-container'
                                  : 'hover:bg-light-surface-container-low/70'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-headline text-title-md text-light-on-surface">
                                  {msg.fullName}
                                  {msg.company ? (
                                    <span className="font-body text-body-md text-light-on-surface-variant">
                                      {' '}
                                      · {msg.company}
                                    </span>
                                  ) : null}
                                </span>
                                <span className="font-label text-label-sm text-light-primary shrink-0">
                                  {STATUS_LABELS[msg.status] || msg.status}
                                </span>
                              </div>
                              <p className="font-label text-label-sm text-light-on-surface-variant">
                                {msg.service} ·{' '}
                                <span className="tabular-nums">
                                  {new Date(msg.createdAt).toLocaleDateString('pt-PT', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </span>
                              </p>
                              <p className="font-body text-body-md text-light-on-surface truncate">
                                {msg.subject}
                              </p>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Right: Inspector Pane */}
                  <div className="lg:col-span-5 bg-light-surface rounded-md border border-light-outline-variant/50 p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                    {!selectedMessage ? (
                      <div className="py-10 text-center flex flex-col items-center gap-2 text-light-on-surface-variant">
                        <Inbox className="w-8 h-8 text-light-primary opacity-75" aria-hidden="true" />
                        <p className="font-headline text-title-md text-light-on-surface">
                          Seleccione uma mensagem
                        </p>
                        <p className="font-body text-body-md max-w-xs">
                          Clique em qualquer solicitação à esquerda para ler o detalhe completo e gerir o acompanhamento.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant/30 pb-3">
                          <div>
                            <p className="font-label text-label-sm text-light-primary uppercase">
                              {selectedMessage.service}
                            </p>
                            <h3 className="font-headline text-title-lg text-light-on-surface mt-0.5">
                              {selectedMessage.subject}
                            </h3>
                            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                              {selectedMessage.fullName}
                              {selectedMessage.company
                                ? ` · ${selectedMessage.company}`
                                : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleMessageDelete(selectedMessage.id)}
                            aria-label="Eliminar mensagem"
                            className="p-2 rounded text-light-error hover:bg-light-error-container cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                              `Re: ${selectedMessage.subject}`
                            )}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container text-light-on-surface font-label text-label-sm hover:bg-light-primary-container"
                          >
                            <Mail className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                            <span>{selectedMessage.email}</span>
                          </a>
                          <a
                            href={`tel:${selectedMessage.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums hover:bg-light-primary-container"
                          >
                            <Phone className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                            <span>{selectedMessage.phone}</span>
                          </a>
                        </div>

                        <div className="p-4 rounded bg-light-surface-container-low text-body-md text-light-on-surface whitespace-pre-wrap">
                          {selectedMessage.message}
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="font-label text-label-sm text-light-on-surface">
                            Estado do Atendimento
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(STATUS_LABELS).map(([key, label]) => (
                              <button
                                key={key}
                                type="button"
                                onClick={() => setStatusDraft(key)}
                                className={`px-3 py-1.5 rounded font-label text-label-sm border cursor-pointer ${
                                  statusDraft === key
                                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                                    : 'bg-light-surface text-light-on-surface-variant border-light-outline-variant'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-light-on-surface">
                            Nota Interna de Seguimento
                          </span>
                          <textarea
                            rows={2}
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Registe acções tomadas, orçamento enviado..."
                            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                          />
                        </label>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleMessageUpdate()}
                          className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary cursor-pointer disabled:opacity-60"
                        >
                          {saving ? 'A guardar...' : 'Guardar Acompanhamento'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'empresa' && (
              <CompanyPanel
                company={cmsData.company}
                onSave={saveCompany}
                saving={saving}
              />
            )}

            {activeTab === 'paginas' && (
              <PagesPanel
                pages={cmsData.pages || []}
                onSavePage={savePage}
                saving={saving}
              />
            )}

            {activeTab === 'projectos' && (
              <ProjectsPanel
                projects={projects}
                onCreate={createProjectHandler}
                onUpdate={updateProjectHandler}
                onDelete={deleteProjectHandler}
              />
            )}

            {activeTab === 'imagens' && (
              <MediaPanel
                media={cmsData.media || []}
                onSave={saveMedia}
                saving={saving}
              />
            )}

            {activeTab === 'contactos' && (
              <ContactsConfigPanel
                company={cmsData.company}
                onSave={saveCompany}
                saving={saving}
              />
            )}

            {activeTab === 'redes' && (
              <SocialsPanel
                socials={cmsData.socials || []}
                onSave={saveSocials}
                saving={saving}
              />
            )}

            {activeTab === 'seo' && (
              <SeoPanel
                settings={cmsData.settings || {}}
                onSave={saveSettings}
                saving={saving}
              />
            )}

            {activeTab === 'configuracoes' && (
              <SettingsPanel
                settings={cmsData.settings || {}}
                storageMode={cmsData.storageMode}
                onSave={saveSettings}
                saving={saving}
              />
            )}

            {activeTab === 'utilizadores' && (
              <UsersPanel
                users={cmsData.users || []}
                invites={cmsData.invites || []}
                currentUser={currentUser}
                onCreate={createUserHandler}
                onToggleActive={toggleUserActiveHandler}
                onChangeRole={changeUserRoleHandler}
                onDelete={deleteUserHandler}
              />
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
