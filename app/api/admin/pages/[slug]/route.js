import { NextResponse } from 'next/server';
import { updatePageConfig } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { pageUpdateSchema } from '@/lib/validation';

export async function PATCH(request, context) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { slug } = await context.params;
    const body = await request.json();
    const parsed = pageUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados da página inválidos.' },
        { status: 400 }
      );
    }

    const page = await updatePageConfig(slug, parsed.data, auth.idToken);
    return NextResponse.json({ page });
  } catch (err) {
    console.error('Page update error:', err);
    return NextResponse.json(
      { error: 'Erro ao actualizar configuração da página.' },
      { status: 500 }
    );
  }
}
