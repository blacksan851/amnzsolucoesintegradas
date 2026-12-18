import { NextResponse } from 'next/server';
import { updateMediaAsset } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { mediaUpdateSchema } from '@/lib/validation';

export async function PATCH(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = mediaUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados de imagem inválidos.' },
        { status: 400 }
      );
    }

    const updated = await updateMediaAsset(parsed.data, auth.idToken);
    return NextResponse.json({ media: updated });
  } catch (err) {
    console.error('Media update error:', err);
    return NextResponse.json({ error: 'Erro ao actualizar imagem.' }, { status: 500 });
  }
}
