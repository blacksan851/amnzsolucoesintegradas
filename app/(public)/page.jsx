import HomeClient from '@/components/HomeClient';
import { getPublicSiteData } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialData = await getPublicSiteData();
  return <HomeClient initialData={initialData} />;
}
