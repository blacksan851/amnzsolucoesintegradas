import { NextResponse } from 'next/server';
import { getPublicSiteData } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(data);
  } catch (err) {
    console.error('Error loading public site data:', err);
    return NextResponse.json(
      { error: 'Não foi possível carregar os dados institucionais.' },
      { status: 500 }
    );
  }
}
