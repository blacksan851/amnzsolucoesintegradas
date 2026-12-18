import ContactsClient from '@/components/ContactsClient';
import { getPublicSiteData } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contactos e Solicitação de Orçamento — AMN Soluções Integradas, LDA',
  description:
    'Entre em contacto com a AMN Soluções Integradas, LDA na Cidade da Matola, Maputo, Moçambique, ou solicite um orçamento institucional.',
};

export default async function ContactsPage({ searchParams }) {
  const initialData = await getPublicSiteData();
  const resolvedParams = await searchParams;
  const preselectedService =
    typeof resolvedParams?.servico === 'string' ? resolvedParams.servico : '';

  return (
    <ContactsClient
      initialData={initialData}
      preselectedService={preselectedService}
    />
  );
}
