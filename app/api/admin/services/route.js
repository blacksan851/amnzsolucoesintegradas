import { NextResponse } from 'next/server';
import { createService, getAdminOverview } from '@/lib/db';
import { handleAdminRouteError, requireAuthenticatedUser } from '@/lib/route-auth';
import { serviceInputSchema } from '@/lib/validation';

export async function GET(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const overview = await getAdminOverview(auth.user, auth.idToken);
    return NextResponse.json({ services: overview.services });
  } catch (err) {
    console.error('Services list error:', err);
    return handleAdminRouteError(err, 'Erro ao carregar serviços.', auth);
  }
}

export async function POST(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = serviceInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados do serviço inválidos.' },
        { status: 400 }
      );
    }

    const created = await createService(parsed.data, auth.idToken);
    return NextResponse.json({ service: created }, { status: 201 });
  } catch (err) {
    console.error('Service create error:', err);
    return handleAdminRouteError(err, 'Erro ao criar serviço.', auth);
  }
}
