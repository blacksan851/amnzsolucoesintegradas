import { NextResponse } from 'next/server';
import { deleteStaffUser, updateStaffUser } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { userUpdateSchema } from '@/lib/validation';

export async function PATCH(request, context) {
  const auth = await requireAuthenticatedUser(request, { adminOnly: true });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const decodedId = decodeURIComponent(id);
    const kind = request.nextUrl.searchParams.get('kind') === 'invite' ? 'invite' : 'user';
    const body = await request.json();
    const parsed = userUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados inválidos.' },
        { status: 400 }
      );
    }

    if (
      (String(auth.user.uid) === decodedId || auth.user.email === decodedId) &&
      parsed.data.active === false
    ) {
      return NextResponse.json(
        { error: 'Não pode desactivar a sua própria conta com sessão activa.' },
        { status: 400 }
      );
    }

    const updated = await updateStaffUser(decodedId, parsed.data, auth.idToken, kind);
    if (!updated) {
      return NextResponse.json({ error: 'Registo não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error('User update error:', err);
    return NextResponse.json({ error: 'Erro ao actualizar utilizador.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const auth = await requireAuthenticatedUser(request, { adminOnly: true });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const decodedId = decodeURIComponent(id);
    const kind = request.nextUrl.searchParams.get('kind') === 'invite' ? 'invite' : 'user';

    if (String(auth.user.uid) === decodedId || auth.user.email === decodedId) {
      return NextResponse.json(
        { error: 'Não pode eliminar a sua própria conta com sessão activa.' },
        { status: 400 }
      );
    }
    const ok = await deleteStaffUser(decodedId, auth.idToken, kind);
    if (!ok) {
      return NextResponse.json({ error: 'Registo não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('User delete error:', err);
    return NextResponse.json({ error: 'Erro ao eliminar utilizador.' }, { status: 500 });
  }
}
