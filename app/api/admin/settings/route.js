import { NextResponse } from 'next/server';
import { updateSiteSettings } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { settingsUpdateSchema } from '@/lib/validation';

export async function PATCH(request) {
  const auth = await requireAuthenticatedUser(request, { adminOnly: true });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Configurações inválidas.' },
        { status: 400 }
      );
    }

    const settings = await updateSiteSettings(parsed.data, auth.idToken);
    return NextResponse.json({ settings });
  } catch (err) {
    console.error('Settings update error:', err);
    return NextResponse.json(
      { error: 'Erro ao guardar configurações.' },
      { status: 500 }
    );
  }
}
