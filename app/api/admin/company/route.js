import { NextResponse } from 'next/server';
import { updateCompanyInfo } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { companyUpdateSchema } from '@/lib/validation';

export async function PATCH(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = companyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados inválidos.' },
        { status: 400 }
      );
    }

    const updated = await updateCompanyInfo(parsed.data, auth.idToken);
    return NextResponse.json({ company: updated });
  } catch (err) {
    console.error('Company update error:', err);
    return NextResponse.json(
      { error: 'Erro ao actualizar dados da empresa.' },
      { status: 500 }
    );
  }
}
