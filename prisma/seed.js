import { PrismaClient } from '@prisma/client';
import {
  DEFAULT_COMPANY,
  DEFAULT_MEDIA,
  DEFAULT_MESSAGES,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_SOCIALS,
} from '../lib/defaults.js';

function createSeedClient() {
  return new PrismaClient();
}

async function main() {
  const prisma = createSeedClient();

  try {
    await prisma.companyInfo.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        heroBadge: DEFAULT_COMPANY.heroBadge,
        heroTitle: DEFAULT_COMPANY.heroTitle,
        heroSubtitle: DEFAULT_COMPANY.heroSubtitle,
        aboutTitle: DEFAULT_COMPANY.aboutTitle,
        aboutText1: DEFAULT_COMPANY.aboutText1,
        aboutText2: DEFAULT_COMPANY.aboutText2,
        mission: DEFAULT_COMPANY.mission,
        vision: DEFAULT_COMPANY.vision,
        valuesJson: JSON.stringify(DEFAULT_COMPANY.values),
        commitment: DEFAULT_COMPANY.commitment,
        address: DEFAULT_COMPANY.address,
        email: DEFAULT_COMPANY.email,
        phone: DEFAULT_COMPANY.phone,
        whatsapp: DEFAULT_COMPANY.whatsapp,
        hours: DEFAULT_COMPANY.hours,
      },
    });

    const existingServices = await prisma.service.count();
    if (existingServices === 0) {
      for (const s of DEFAULT_SERVICES) {
        await prisma.service.create({
          data: {
            order: s.order,
            code: s.code,
            categoryTag: s.categoryTag,
            filterGroup: s.filterGroup,
            title: s.title,
            itemsJson: JSON.stringify(s.items),
            icon: s.icon,
            accentTone: s.accentTone,
            published: s.published,
            featured: s.featured,
            description: s.description || '',
          },
        });
      }
    }

    for (const m of DEFAULT_MEDIA) {
      await prisma.mediaAsset.upsert({
        where: { slot: m.slot },
        update: {},
        create: {
          slot: m.slot,
          label: m.label,
          url: m.url,
          alt: m.alt,
        },
      });
    }

    for (const soc of DEFAULT_SOCIALS) {
      await prisma.socialLink.upsert({
        where: { platform: soc.platform },
        update: {},
        create: {
          platform: soc.platform,
          url: soc.url,
          active: soc.active,
          order: soc.order,
        },
      });
    }

    await prisma.siteSettings.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        seoTitle: DEFAULT_SETTINGS.seoTitle,
        seoDescription: DEFAULT_SETTINGS.seoDescription,
        seoKeywords: DEFAULT_SETTINGS.seoKeywords,
        ogImageUrl: DEFAULT_SETTINGS.ogImageUrl,
        antiSpamEnabled: DEFAULT_SETTINGS.antiSpamEnabled,
        maintenanceMode: DEFAULT_SETTINGS.maintenanceMode,
        notifyEmail: DEFAULT_SETTINGS.notifyEmail,
      },
    });

    const existingMessages = await prisma.contactMessage.count();
    if (existingMessages === 0) {
      for (const msg of DEFAULT_MESSAGES) {
        await prisma.contactMessage.create({
          data: {
            fullName: msg.fullName,
            company: msg.company,
            email: msg.email,
            phone: msg.phone,
            service: msg.service,
            subject: msg.subject,
            message: msg.message,
            status: msg.status,
            internalNote: msg.internalNote,
            createdAt: new Date(msg.createdAt),
          },
        });
      }
    }

    console.log('AMN Soluções Integradas MySQL seed completed.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
