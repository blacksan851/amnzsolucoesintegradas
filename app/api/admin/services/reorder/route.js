import { NextResponse } from 'next/server';
import { reorderServices } from '@/lib/db';
import { handleAdminRouteError, requireAuthenticatedUser } from '@/lib/route-auth';
import { serviceReorderSchema } from '@/lib/validation';

export async function PATCH(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = serviceReorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Ordem de serviços inválida.' },
        { status: 400 }
      );
    }

    const updated = await reorderServices(parsed.data.items, auth.idToken);
    return NextResponse.json({ services: updated });
  } catch (err) {
    console.error('Services reorder error:', err);
    return handleAdminRouteError(err, 'Erro ao reordenar serviços.', auth);
  }
}
