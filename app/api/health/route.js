import { NextResponse } from 'next/server';
import { getStorageMode } from '@/lib/db';

export async function GET() {
  const mode = await getStorageMode();
  return NextResponse.json({
    ok: true,
    service: 'amn-solucoes-integradas',
    storage: mode,
    timestamp: new Date().toISOString(),
  });
}
