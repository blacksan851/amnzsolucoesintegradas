import { NextResponse } from 'next/server';
import { deleteService, updateService } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { serviceInputSchema } from '@/lib/validation';

export async function PATCH(request, context) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = serviceInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados do serviço inválidos.' },
        { status: 400 }
      );
    }

    const updated = await updateService(id, parsed.data, auth.idToken);
    if (!updated) {
      return NextResponse.json({ error: 'Serviço não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ service: updated });
  } catch (err) {
    console.error('Service update error:', err);
    return NextResponse.json({ error: 'Erro ao actualizar serviço.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const ok = await deleteService(id, auth.idToken);
    if (!ok) {
      return NextResponse.json({ error: 'Serviço não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Service delete error:', err);
    return NextResponse.json({ error: 'Erro ao eliminar serviço.' }, { status: 500 });
  }
}
