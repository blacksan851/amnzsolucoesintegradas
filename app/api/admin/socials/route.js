import { NextResponse } from 'next/server';
import { replaceSocialLinks } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { socialLinksUpdateSchema } from '@/lib/validation';

export async function PUT(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = socialLinksUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados de redes sociais inválidos.' },
        { status: 400 }
      );
    }

    const socials = await replaceSocialLinks(parsed.data.socials, auth.idToken);
    return NextResponse.json({ socials });
  } catch (err) {
    console.error('Socials update error:', err);
    return NextResponse.json(
      { error: 'Erro ao guardar redes sociais.' },
      { status: 500 }
    );
  }
}
