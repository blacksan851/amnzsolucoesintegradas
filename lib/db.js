import crypto from 'node:crypto';
import {
  DEFAULT_COMPANY,
  DEFAULT_MEDIA,
  DEFAULT_MESSAGES,
  DEFAULT_PAGES,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_SOCIALS,
} from './defaults.js';
import { BOOTSTRAPPED_ADMIN_EMAIL } from './firebase-server.js';
import {
  buildCommitWrite,
  commitFirestoreWrites,
  deleteFirestoreDoc,
  getFirestoreDoc,
  listFirestoreCollection,
  rawTimestamp,
  runPublicStructuredQuery,
} from './firestore-rest.js';

function cleanUndefined(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
}

function makeSlugId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export async function getStorageMode() {
  return 'firebase-firestore';
}

export async function resolveAuthorizedUser(claims, idToken) {
  const email = (claims.email || '').toLowerCase();
  const isBootstrapped = email === BOOTSTRAPPED_ADMIN_EMAIL && claims.emailVerified === true;

  let userDoc = null;
  try {
    userDoc = await getFirestoreDoc('users', claims.uid, idToken);
  } catch {
    userDoc = null;
  }

  let inviteDoc = null;
  if (!userDoc) {
    try {
      inviteDoc = await getFirestoreDoc('invites', email, idToken);
    } catch {
      inviteDoc = null;
    }
  }

  if (userDoc) {
    if (!userDoc.active && !isBootstrapped) {
      return null;
    }
    return {
      uid: claims.uid,
      id: claims.uid,
      name: userDoc.name || claims.name,
      email,
      role: isBootstrapped ? 'ADMIN' : userDoc.role,
      active: isBootstrapped ? true : Boolean(userDoc.active),
    };
  }

  if (isBootstrapped) {
    const newProfile = {
      uid: claims.uid,
      name: claims.name || 'Administrador AMN',
      email,
      role: 'ADMIN',
      active: true,
    };
    try {
      await commitFirestoreWrites(
        [
          buildCommitWrite({
            collectionPath: 'users',
            docId: claims.uid,
            data: newProfile,
            serverTimeFields: ['createdAt', 'updatedAt'],
            createOnly: true,
          }),
        ],
        idToken
      );
    } catch (err) {
      console.error('Could not persist bootstrapped admin user doc:', err.message);
    }
    return { ...newProfile, id: claims.uid };
  }

  if (inviteDoc && inviteDoc.active) {
    const newProfile = {
      uid: claims.uid,
      name: inviteDoc.name || claims.name,
      email,
      role: inviteDoc.role === 'ADMIN' ? 'ADMIN' : 'EDITOR',
      active: true,
    };
    try {
      await commitFirestoreWrites(
        [
          buildCommitWrite({
            collectionPath: 'users',
            docId: claims.uid,
            data: newProfile,
            serverTimeFields: ['createdAt', 'updatedAt'],
            createOnly: true,
          }),
        ],
        idToken
      );
    } catch (err) {
      console.error('Could not create invited user profile:', err.message);
    }
    return { ...newProfile, id: claims.uid };
  }

  return null;
}

export async function ensureFirestoreSeeded(user, idToken) {
  if (!user || user.role !== 'ADMIN') return;
  try {
    const sentinel = await getFirestoreDoc('system', 'seed', idToken);
    if (sentinel?.seeded) return;
  } catch {
    // Proceed to check individual documents
  }

  const writes = [];
  const companyDoc = await getFirestoreDoc('site_content', 'company', idToken).catch(() => null);
  if (!companyDoc) {
    const { id: _id, ...companyPayload } = DEFAULT_COMPANY;
    writes.push(
      buildCommitWrite({
        collectionPath: 'site_content',
        docId: 'company',
        data: companyPayload,
        serverTimeFields: ['updatedAt'],
      })
    );
  }

  const existingServices = await listFirestoreCollection('services', idToken, 20).catch(() => []);
  if (existingServices.length === 0) {
    for (const s of DEFAULT_SERVICES) {
      const { id, ...srvData } = s;
      writes.push(
        buildCommitWrite({
          collectionPath: 'services',
          docId: `srv_${String(id).padStart(2, '0')}`,
          data: {
            order: srvData.order,
            code: srvData.code,
            categoryTag: srvData.categoryTag,
            filterGroup: srvData.filterGroup,
            title: srvData.title,
            items: srvData.items,
            icon: srvData.icon,
            accentTone: srvData.accentTone,
            published: Boolean(srvData.published),
            featured: Boolean(srvData.featured),
            description: srvData.description || '',
          },
          serverTimeFields: ['createdAt', 'updatedAt'],
        })
      );
    }
  }

  const existingMedia = await listFirestoreCollection('media', idToken, 20).catch(() => []);
  if (existingMedia.length === 0) {
    for (const m of DEFAULT_MEDIA) {
      writes.push(
        buildCommitWrite({
          collectionPath: 'media',
          docId: m.slot,
          data: {
            slot: m.slot,
            label: m.label,
            url: m.url,
            alt: m.alt,
          },
          serverTimeFields: ['updatedAt'],
        })
      );
    }
  }

  const existingSocials = await listFirestoreCollection('socials', idToken, 20).catch(() => []);
  if (existingSocials.length === 0) {
    for (const soc of DEFAULT_SOCIALS) {
      const docId = soc.platform.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      writes.push(
        buildCommitWrite({
          collectionPath: 'socials',
          docId,
          data: {
            platform: soc.platform,
            url: soc.url,
            active: Boolean(soc.active),
            order: Number(soc.order),
          },
          serverTimeFields: ['updatedAt'],
        })
      );
    }
  }

  const existingPages = await listFirestoreCollection('pages', idToken, 20).catch(() => []);
  if (existingPages.length === 0) {
    for (const pg of DEFAULT_PAGES) {
      writes.push(
        buildCommitWrite({
          collectionPath: 'pages',
          docId: pg.slug,
          data: {
            slug: pg.slug,
            title: pg.title,
            subtitle: pg.subtitle,
            metaTitle: pg.metaTitle,
            metaDescription: pg.metaDescription,
            visible: Boolean(pg.visible),
            order: Number(pg.order),
          },
          serverTimeFields: ['updatedAt'],
        })
      );
    }
  }

  const publicSeoDoc = await getFirestoreDoc('public_seo', 'general', idToken).catch(() => null);
  if (!publicSeoDoc) {
    writes.push(
      buildCommitWrite({
        collectionPath: 'public_seo',
        docId: 'general',
        data: {
          seoTitle: DEFAULT_SETTINGS.seoTitle,
          seoDescription: DEFAULT_SETTINGS.seoDescription,
          seoKeywords: DEFAULT_SETTINGS.seoKeywords,
          ogImageUrl: DEFAULT_SETTINGS.ogImageUrl,
          maintenanceMode: Boolean(DEFAULT_SETTINGS.maintenanceMode),
        },
        serverTimeFields: ['updatedAt'],
      })
    );
  }

  const settingsDoc = await getFirestoreDoc('settings', 'general', idToken).catch(() => null);
  if (!settingsDoc) {
    writes.push(
      buildCommitWrite({
        collectionPath: 'settings',
        docId: 'general',
        data: {
          antiSpamEnabled: Boolean(DEFAULT_SETTINGS.antiSpamEnabled),
          notifyEmail: DEFAULT_SETTINGS.notifyEmail,
        },
        serverTimeFields: ['updatedAt'],
      })
    );
  }

  const existingMsgs = await listFirestoreCollection('contact_messages', idToken, 5).catch(() => []);
  if (existingMsgs.length === 0) {
    for (const msg of DEFAULT_MESSAGES) {
      writes.push(
        buildCommitWrite({
          collectionPath: 'contact_messages',
          docId: `msg_seed_${msg.id}`,
          data: {
            fullName: msg.fullName,
            company: msg.company || '',
            email: msg.email,
            phone: msg.phone,
            service: msg.service,
            subject: msg.subject,
            message: msg.message,
            status: 'nova',
            internalNote: '',
          },
          serverTimeFields: ['createdAt', 'updatedAt'],
        })
      );
    }
  }

  writes.push(
    buildCommitWrite({
      collectionPath: 'system',
      docId: 'seed',
      data: {
        seeded: true,
        seededBy: user.email,
      },
      serverTimeFields: ['seededAt'],
      createOnly: true,
    })
  );

  if (writes.length > 0) {
    await commitFirestoreWrites(writes, idToken);
  }
}

export async function getPublicSiteData() {
  try {
    const [companyDoc, serviceRows, projectRows, mediaRows, socialRows, pageRows, seoDoc] =
      await Promise.all([
        getFirestoreDoc('site_content', 'company').catch(() => null),
        runPublicStructuredQuery('services', [{ field: 'published', value: true }], null, 50).catch(() => []),
        runPublicStructuredQuery('projects', [{ field: 'published', value: true }], null, 50).catch(() => []),
        listFirestoreCollection('media', null, 10).catch(() => []),
        runPublicStructuredQuery('socials', [{ field: 'active', value: true }], null, 20).catch(() => []),
        runPublicStructuredQuery('pages', [{ field: 'visible', value: true }], null, 20).catch(() => []),
        getFirestoreDoc('public_seo', 'general').catch(() => null),
      ]);

    const isInitialized = Boolean(
      companyDoc || seoDoc || mediaRows.length > 0 || pageRows.length > 0
    );
    const company = companyDoc ? { ...DEFAULT_COMPANY, ...companyDoc } : DEFAULT_COMPANY;
    const services =
      serviceRows.length > 0 || isInitialized
        ? [...serviceRows].sort((a, b) => Number(a.order) - Number(b.order))
        : DEFAULT_SERVICES.filter((s) => s.published);
    const projects = [...projectRows].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    const media = mediaRows.length > 0 ? mediaRows : DEFAULT_MEDIA;
    const socials =
      socialRows.length > 0
        ? [...socialRows].sort((a, b) => Number(a.order) - Number(b.order))
        : DEFAULT_SOCIALS.filter((s) => s.active);
    const pages =
      pageRows.length > 0
        ? [...pageRows].sort((a, b) => Number(a.order) - Number(b.order))
        : DEFAULT_PAGES;
    const seo = seoDoc
      ? { ...DEFAULT_SETTINGS, ...seoDoc }
      : {
          seoTitle: DEFAULT_SETTINGS.seoTitle,
          seoDescription: DEFAULT_SETTINGS.seoDescription,
          seoKeywords: DEFAULT_SETTINGS.seoKeywords,
          ogImageUrl: DEFAULT_SETTINGS.ogImageUrl,
          maintenanceMode: DEFAULT_SETTINGS.maintenanceMode,
        };

    return { company, services, projects, media, socials, pages, seo };
  } catch {
    return {
      company: DEFAULT_COMPANY,
      services: DEFAULT_SERVICES.filter((s) => s.published),
      projects: [],
      media: DEFAULT_MEDIA,
      socials: DEFAULT_SOCIALS.filter((s) => s.active),
      pages: DEFAULT_PAGES,
      seo: {
        seoTitle: DEFAULT_SETTINGS.seoTitle,
        seoDescription: DEFAULT_SETTINGS.seoDescription,
        seoKeywords: DEFAULT_SETTINGS.seoKeywords,
        ogImageUrl: DEFAULT_SETTINGS.ogImageUrl,
        maintenanceMode: DEFAULT_SETTINGS.maintenanceMode,
      },
    };
  }
}

export async function createContactMessage(input) {
  const docId = makeSlugId('msg');
  const payload = {
    fullName: input.fullName,
    company: input.company || '',
    email: input.email,
    phone: input.phone,
    service: input.service,
    subject: input.subject,
    message: input.message,
    status: 'nova',
    internalNote: '',
  };

  await commitFirestoreWrites([
    buildCommitWrite({
      collectionPath: 'contact_messages',
      docId,
      data: payload,
      serverTimeFields: ['createdAt', 'updatedAt'],
      createOnly: true,
    }),
  ]);

  return { id: docId, ...payload };
}

export async function getAdminOverview(user, idToken) {
  if (user.role === 'ADMIN') {
    await ensureFirestoreSeeded(user, idToken).catch(() => {});
  }

  const [
    companyDoc,
    services,
    projects,
    media,
    messages,
    socials,
    pages,
    publicSeoDoc,
    adminSettingsDoc,
    usersList,
    invitesList,
  ] = await Promise.all([
    getFirestoreDoc('site_content', 'company', idToken).catch(() => null),
    listFirestoreCollection('services', idToken, 100).catch(() => []),
    listFirestoreCollection('projects', idToken, 100).catch(() => []),
    listFirestoreCollection('media', idToken, 20).catch(() => []),
    listFirestoreCollection('contact_messages', idToken, 200).catch(() => []),
    listFirestoreCollection('socials', idToken, 20).catch(() => []),
    listFirestoreCollection('pages', idToken, 30).catch(() => []),
    getFirestoreDoc('public_seo', 'general', idToken).catch(() => null),
    getFirestoreDoc('settings', 'general', idToken).catch(() => null),
    user.role === 'ADMIN'
      ? listFirestoreCollection('users', idToken, 100).catch(() => [])
      : Promise.resolve([]),
    user.role === 'ADMIN'
      ? listFirestoreCollection('invites', idToken, 100).catch(() => [])
      : Promise.resolve([]),
  ]);

  const isInitialized = Boolean(
    companyDoc || publicSeoDoc || adminSettingsDoc || media.length > 0 || services.length > 0
  );

  return {
    storageMode: 'firebase-firestore',
    company: companyDoc ? { ...DEFAULT_COMPANY, ...companyDoc } : DEFAULT_COMPANY,
    services:
      services.length > 0 || isInitialized
        ? [...services].sort((a, b) => Number(a.order) - Number(b.order))
        : DEFAULT_SERVICES,
    projects: [...projects].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    ),
    media: media.length > 0 ? media : DEFAULT_MEDIA,
    messages: [...messages].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    ),
    socials:
      socials.length > 0
        ? [...socials].sort((a, b) => Number(a.order) - Number(b.order))
        : DEFAULT_SOCIALS,
    pages:
      pages.length > 0
        ? [...pages].sort((a, b) => Number(a.order) - Number(b.order))
        : DEFAULT_PAGES,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(publicSeoDoc || {}),
      ...(adminSettingsDoc || {}),
    },
    users: usersList,
    invites: invitesList,
  };
}

export async function updateCompanyInfo(patch, idToken) {
  const existing = (await getFirestoreDoc('site_content', 'company', idToken)) || DEFAULT_COMPANY;
  const merged = {
    heroBadge: patch.heroBadge ?? existing.heroBadge,
    heroTitle: patch.heroTitle ?? existing.heroTitle,
    heroSubtitle: patch.heroSubtitle ?? existing.heroSubtitle,
    aboutTitle: patch.aboutTitle ?? existing.aboutTitle,
    aboutText1: patch.aboutText1 ?? existing.aboutText1,
    aboutText2: patch.aboutText2 ?? existing.aboutText2,
    mission: patch.mission ?? existing.mission,
    vision: patch.vision ?? existing.vision,
    values: Array.isArray(patch.values) ? patch.values : existing.values,
    commitment: patch.commitment ?? existing.commitment,
    address: patch.address ?? existing.address,
    email: patch.email ?? existing.email,
    phone: patch.phone ?? existing.phone,
    whatsapp: patch.whatsapp ?? existing.whatsapp,
    hours: patch.hours ?? existing.hours,
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'site_content',
        docId: 'company',
        data: merged,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { id: 'company', ...merged };
}

export async function createService(input, idToken) {
  const docId = makeSlugId('srv');
  const data = {
    order: Number(input.order),
    code: input.code,
    categoryTag: input.categoryTag,
    filterGroup: input.filterGroup,
    title: input.title,
    items: input.items,
    icon: input.icon || 'briefcase',
    accentTone: input.accentTone || 'primary',
    published: Boolean(input.published),
    featured: Boolean(input.featured),
    description: input.description || '',
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'services',
        docId,
        data,
        serverTimeFields: ['createdAt', 'updatedAt'],
        createOnly: true,
      }),
    ],
    idToken
  );

  return { id: docId, ...data };
}

export async function updateService(id, input, idToken) {
  const existing = await getFirestoreDoc('services', String(id), idToken);
  if (!existing) return null;

  const createdAt = rawTimestamp(existing.createdAt);
  const data = {
    order: Number(input.order),
    code: input.code,
    categoryTag: input.categoryTag,
    filterGroup: input.filterGroup,
    title: input.title,
    items: input.items,
    icon: input.icon || 'briefcase',
    accentTone: input.accentTone || 'primary',
    published: Boolean(input.published),
    featured: Boolean(input.featured),
    description: input.description || '',
    createdAt,
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'services',
        docId: String(id),
        data,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { id: String(id), ...data, createdAt: existing.createdAt || null };
}

export async function reorderServices(items, idToken) {
  const existingDocs = await Promise.all(
    items.map((item) => getFirestoreDoc('services', String(item.id), idToken).catch(() => null))
  );

  const writes = [];
  for (let i = 0; i < items.length; i += 1) {
    const existing = existingDocs[i];
    const target = items[i];
    if (!existing) continue;

    writes.push(
      buildCommitWrite({
        collectionPath: 'services',
        docId: String(target.id),
        data: {
          order: Number(target.order),
          code: target.code || existing.code,
          categoryTag: existing.categoryTag,
          filterGroup: existing.filterGroup,
          title: existing.title,
          items: Array.isArray(existing.items) && existing.items.length > 0 ? existing.items : [existing.title],
          icon: existing.icon || 'briefcase',
          accentTone: existing.accentTone || 'primary',
          published: Boolean(existing.published),
          featured: Boolean(existing.featured),
          description: existing.description || '',
          createdAt: rawTimestamp(existing.createdAt),
        },
        serverTimeFields: ['updatedAt'],
      })
    );
  }

  if (writes.length > 0) {
    await commitFirestoreWrites(writes, idToken);
  }
  return listFirestoreCollection('services', idToken, 100);
}

export async function deleteService(id, idToken) {
  return deleteFirestoreDoc('services', String(id), idToken);
}

export async function createProject(input, idToken) {
  const docId = makeSlugId('proj');
  const data = {
    title: input.title,
    category: input.category,
    location: input.location,
    client: input.client || '',
    summary: input.summary,
    imageUrl: input.imageUrl,
    published: Boolean(input.published),
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'projects',
        docId,
        data,
        serverTimeFields: ['createdAt', 'updatedAt'],
        createOnly: true,
      }),
    ],
    idToken
  );

  return { id: docId, ...data };
}

export async function updateProject(id, input, idToken) {
  const existing = await getFirestoreDoc('projects', String(id), idToken);
  if (!existing) return null;

  const createdAt = rawTimestamp(existing.createdAt);
  const data = {
    title: input.title,
    category: input.category,
    location: input.location,
    client: input.client || '',
    summary: input.summary,
    imageUrl: input.imageUrl,
    published: Boolean(input.published),
    createdAt,
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'projects',
        docId: String(id),
        data,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { id: String(id), ...data, createdAt: existing.createdAt || null };
}

export async function deleteProject(id, idToken) {
  return deleteFirestoreDoc('projects', String(id), idToken);
}

export async function updateMediaAsset(input, idToken) {
  const existing = await getFirestoreDoc('media', input.slot, idToken).catch(() => null);
  const data = {
    slot: input.slot,
    label: input.label || existing?.label || input.slot,
    url: input.url,
    alt: input.alt,
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'media',
        docId: input.slot,
        data,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { id: input.slot, ...data };
}

export async function updateMessage(id, patch, idToken) {
  const existing = await getFirestoreDoc('contact_messages', String(id), idToken);
  if (!existing) return null;

  const data = {
    fullName: existing.fullName,
    company: existing.company || '',
    email: existing.email,
    phone: existing.phone,
    service: existing.service,
    subject: existing.subject,
    message: existing.message,
    status: patch.status,
    internalNote: patch.internalNote ?? '',
    createdAt: rawTimestamp(existing.createdAt),
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'contact_messages',
        docId: String(id),
        data,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { id: String(id), ...data, createdAt: existing.createdAt || null };
}

export async function deleteMessage(id, idToken) {
  return deleteFirestoreDoc('contact_messages', String(id), idToken);
}

export async function replaceSocialLinks(socials, idToken) {
  const writes = socials.map((s) => {
    const docId = s.platform.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    return buildCommitWrite({
      collectionPath: 'socials',
      docId,
      data: {
        platform: s.platform,
        url: s.url,
        active: Boolean(s.active),
        order: Number(s.order),
      },
      serverTimeFields: ['updatedAt'],
    });
  });

  if (writes.length > 0) {
    await commitFirestoreWrites(writes, idToken);
  }
  return listFirestoreCollection('socials', idToken, 20);
}

export async function updatePageConfig(slug, input, idToken) {
  const existing = await getFirestoreDoc('pages', String(slug), idToken);
  const fallback = DEFAULT_PAGES.find((p) => p.slug === slug) || {
    slug,
    title: input.title,
    subtitle: '',
    metaTitle: input.title,
    metaDescription: '',
    visible: true,
    order: 1,
  };

  const data = {
    slug: existing?.slug || fallback.slug,
    title: input.title,
    subtitle: input.subtitle ?? '',
    metaTitle: input.metaTitle,
    metaDescription: input.metaDescription ?? '',
    visible: Boolean(input.visible),
    order: Number(input.order ?? fallback.order),
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'pages',
        docId: String(slug),
        data,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { id: String(slug), ...data };
}

export async function updateSiteSettings(patch, idToken) {
  const [existingSeo, existingSettings] = await Promise.all([
    getFirestoreDoc('public_seo', 'general', idToken).catch(() => null),
    getFirestoreDoc('settings', 'general', idToken).catch(() => null),
  ]);

  const seoData = cleanUndefined({
    seoTitle: patch.seoTitle ?? existingSeo?.seoTitle ?? DEFAULT_SETTINGS.seoTitle,
    seoDescription:
      patch.seoDescription ?? existingSeo?.seoDescription ?? DEFAULT_SETTINGS.seoDescription,
    seoKeywords: patch.seoKeywords ?? existingSeo?.seoKeywords ?? DEFAULT_SETTINGS.seoKeywords,
    ogImageUrl: patch.ogImageUrl ?? existingSeo?.ogImageUrl ?? DEFAULT_SETTINGS.ogImageUrl,
    maintenanceMode:
      patch.maintenanceMode ?? existingSeo?.maintenanceMode ?? DEFAULT_SETTINGS.maintenanceMode,
  });

  const adminSettingsData = cleanUndefined({
    antiSpamEnabled:
      patch.antiSpamEnabled ??
      existingSettings?.antiSpamEnabled ??
      DEFAULT_SETTINGS.antiSpamEnabled,
    notifyEmail:
      patch.notifyEmail ?? existingSettings?.notifyEmail ?? DEFAULT_SETTINGS.notifyEmail,
  });

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'public_seo',
        docId: 'general',
        data: seoData,
        serverTimeFields: ['updatedAt'],
      }),
      buildCommitWrite({
        collectionPath: 'settings',
        docId: 'general',
        data: adminSettingsData,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { ...seoData, ...adminSettingsData };
}

export async function listUsers(idToken) {
  const [users, invites] = await Promise.all([
    listFirestoreCollection('users', idToken, 100).catch(() => []),
    listFirestoreCollection('invites', idToken, 100).catch(() => []),
  ]);
  return { users, invites };
}

export async function createStaffInvite(input, idToken) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await getFirestoreDoc('invites', normalizedEmail, idToken).catch(() => null);
  if (existing) {
    return { error: 'EMAIL_EXISTS' };
  }

  const data = {
    email: normalizedEmail,
    name: input.name.trim(),
    role: input.role,
    active: Boolean(input.active),
  };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: 'invites',
        docId: normalizedEmail,
        data,
        serverTimeFields: ['createdAt', 'updatedAt'],
        createOnly: true,
      }),
    ],
    idToken
  );

  return { invite: { id: normalizedEmail, ...data } };
}

export async function updateStaffUser(id, patch, idToken, kind = 'user') {
  const collection = kind === 'invite' ? 'invites' : 'users';
  const existing = await getFirestoreDoc(collection, String(id), idToken);
  if (!existing) return null;

  const createdAt = rawTimestamp(existing.createdAt);
  const data =
    collection === 'invites'
      ? {
          email: existing.email,
          name: patch.name ?? existing.name,
          role: patch.role ?? existing.role,
          active: patch.active ?? existing.active,
          createdAt,
        }
      : {
          uid: existing.uid || String(id),
          name: patch.name ?? existing.name,
          email: existing.email,
          role: patch.role ?? existing.role,
          active: patch.active ?? existing.active,
          createdAt,
        };

  await commitFirestoreWrites(
    [
      buildCommitWrite({
        collectionPath: collection,
        docId: String(id),
        data,
        serverTimeFields: ['updatedAt'],
      }),
    ],
    idToken
  );

  return { id: String(id), ...data, createdAt: existing.createdAt || null };
}

export async function deleteStaffUser(id, idToken, kind = 'user') {
  const collection = kind === 'invite' ? 'invites' : 'users';
  return deleteFirestoreDoc(collection, String(id), idToken);
}
