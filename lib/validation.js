import { z } from 'zod';

export function isSafeUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const safeUrlSchema = z
  .string()
  .trim()
  .min(1, 'URL obrigatório.')
  .max(500)
  .refine(isSafeUrl, 'URL inválido. Utilize apenas http(s):// ou caminhos locais /images/...');

export const contactSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Indique o seu nome completo.').max(140),
  company: z.string().trim().max(140).optional().default(''),
  email: z.string().trim().email('Indique um endereço de email válido.').max(180),
  phone: z.string().trim().min(6, 'Indique um contacto telefónico válido.').max(64),
  service: z.string().trim().min(2, 'Seleccione o serviço pretendido.').max(140),
  subject: z.string().trim().min(2, 'Indique o assunto da solicitação.').max(180),
  message: z
    .string()
    .trim()
    .min(10, 'Descreva a sua necessidade com pelo menos 10 caracteres.')
    .max(4000),
  website_hp: z.string().max(200).optional().default(''),
});

export const authSetupSchema = z.object({
  name: z.string().trim().min(2, 'Indique o nome do administrador.').max(120),
  email: z.string().trim().email('Email inválido.').max(180),
  password: z
    .string()
    .min(8, 'A palavra-passe deve ter pelo menos 8 caracteres.')
    .max(128),
});

export const authLoginSchema = z.object({
  email: z.string().trim().email('Email inválido.').max(180),
  password: z.string().min(1, 'Indique a palavra-passe.').max(128),
});

export const companyUpdateSchema = z.object({
  heroBadge: z.string().trim().min(2).max(160).optional(),
  heroTitle: z.string().trim().min(4).max(255).optional(),
  heroSubtitle: z.string().trim().min(10).max(2000).optional(),
  aboutTitle: z.string().trim().min(2).max(160).optional(),
  aboutText1: z.string().trim().min(10).max(3000).optional(),
  aboutText2: z.string().trim().min(10).max(3000).optional(),
  mission: z.string().trim().min(10).max(2000).optional(),
  vision: z.string().trim().min(10).max(2000).optional(),
  values: z.array(z.string().trim().min(1).max(80)).min(1).max(12).optional(),
  commitment: z.string().trim().min(10).max(2000).optional(),
  address: z.string().trim().min(4).max(255).optional(),
  email: z.string().trim().email().max(180).optional(),
  phone: z.string().trim().min(6).max(64).optional(),
  whatsapp: z.string().trim().min(6).max(64).optional(),
  hours: z.string().trim().min(4).max(160).optional(),
});

export const serviceInputSchema = z.object({
  order: z.coerce.number().int().min(1, 'A ordem deve ser entre 1 e 99.').max(99, 'A ordem máxima é 99.'),
  code: z.string().trim().min(1, 'Indique o código do serviço.').max(16),
  categoryTag: z.string().trim().min(2, 'Indique a etiqueta de sector.').max(80),
  filterGroup: z.enum(['comercio', 'operacoes']),
  title: z.string().trim().min(2, 'Indique o título do serviço.').max(160),
  items: z
    .array(z.string().trim().min(1).max(200))
    .min(1, 'Adicione pelo menos um sub-serviço.')
    .max(10, 'Máximo de 10 itens por serviço.'),
  icon: z.string().trim().min(1).max(64).default('briefcase'),
  accentTone: z.enum(['primary', 'secondary', 'dark']).default('primary'),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  description: z.string().trim().max(1000).optional().default(''),
});

export const serviceReorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(128),
        order: z.coerce.number().int().min(1).max(99),
        code: z.string().trim().min(1).max(16).optional(),
      })
    )
    .min(1)
    .max(50),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(3, 'Indique o título do projecto.').max(180),
  category: z.string().trim().min(2, 'Indique a categoria.').max(100),
  location: z.string().trim().min(2, 'Indique a localização.').max(140),
  client: z.string().trim().max(140).optional().default(''),
  summary: z.string().trim().min(10, 'Indique uma descrição sumária.').max(2000),
  imageUrl: safeUrlSchema,
  published: z.boolean().default(true),
});

export const mediaUpdateSchema = z.object({
  slot: z.enum(['hero', 'about', 'commitment']),
  label: z.string().trim().min(2).max(140).optional(),
  url: safeUrlSchema,
  alt: z.string().trim().min(3).max(255),
});

export const messageUpdateSchema = z.object({
  status: z.enum(['nova', 'tratamento', 'respondida', 'arquivada']),
  internalNote: z.string().trim().max(2000).optional().default(''),
});

export const socialLinksUpdateSchema = z.object({
  socials: z.array(
    z.object({
      platform: z.string().trim().min(2).max(64),
      url: safeUrlSchema,
      active: z.boolean(),
      order: z.coerce.number().int().min(1).max(20),
    })
  ),
});

export const settingsUpdateSchema = z.object({
  seoTitle: z.string().trim().min(4).max(180).optional(),
  seoDescription: z.string().trim().min(10).max(500).optional(),
  seoKeywords: z.string().trim().max(500).optional(),
  ogImageUrl: safeUrlSchema.optional(),
  antiSpamEnabled: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
  notifyEmail: z.string().trim().email().max(180).optional(),
});

export const pageUpdateSchema = z.object({
  title: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(500).optional().default(''),
  metaTitle: z.string().trim().min(2).max(180),
  metaDescription: z.string().trim().max(500).optional().default(''),
  visible: z.boolean().default(true),
  order: z.coerce.number().int().min(1).max(50).default(1),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  role: z.enum(['ADMIN', 'EDITOR']).default('EDITOR'),
  active: z.boolean().default(true),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(['ADMIN', 'EDITOR']).optional(),
  active: z.boolean().optional(),
});

