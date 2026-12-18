# AMN Soluções Integradas, LDA — Website Institucional & CMS

Aplicação full-stack em **Next.js (App Router)**, **React**, **JavaScript**, **Tailwind CSS**, **Node.js API**, **MySQL** e **Prisma ORM**, preparada para deploy na **Vercel** e controlo de versões no **GitHub**.

## Estrutura do Projecto

- `app/` — Páginas Next.js App Router (`/`, `/contactos`, `/admin`) e rotas API (`/api/*`)
- `components/` — Componentes React da interface pública e painel administrativo
- `lib/` — Ligação Prisma (`prisma.js`), repositório de dados (`db.js`), autenticação (`auth.js`, `route-auth.js`) e validação (`validation.js`)
- `prisma/` — Schema MySQL (`schema.prisma`), migrações (`migrations/`) e seed (`seed.js`)
- `public/images/` — Imagens institucionais

## Variáveis de Ambiente

Configure as variáveis definidas em `.env.example`:

- `DATABASE_URL` — String de ligação MySQL (`mysql://USER:PASSWORD@HOST:3306/DATABASE?sslaccept=strict`)
- `ADMIN_BOOTSTRAP_EMAIL` — *(Opcional)* Email inicial do administrador
- `ADMIN_BOOTSTRAP_PASSWORD` — *(Opcional)* Palavra-passe inicial do administrador

## Comandos Base

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

## Deploy na Vercel

1. Submeta o repositório no **GitHub**.
2. Importe o projecto na **Vercel**.
3. Adicione `DATABASE_URL` (MySQL gerido, ex.: PlanetScale, Railway, Aiven ou RDS) nas variáveis de ambiente da Vercel.
4. Execute `npx prisma migrate deploy` e `npm run db:seed` contra a base de dados de produção.
5. Aceda a `/admin` para concluir a configuração da conta de administrador (caso não utilize `ADMIN_BOOTSTRAP_PASSWORD`).
