import { NextResponse } from 'next/server';
import { deleteMessage, updateMessage } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { messageUpdateSchema } from '@/lib/validation';

export async function PATCH(request, context) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = messageUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados inválidos.' },
        { status: 400 }
      );
    }

    const updated = await updateMessage(id, parsed.data, auth.idToken);
    if (!updated) {
      return NextResponse.json({ error: 'Mensagem não encontrada.' }, { status: 404 });
    }
    return NextResponse.json({ message: updated });
  } catch (err) {
    console.error('Message update error:', err);
    return NextResponse.json({ error: 'Erro ao actualizar mensagem.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const auth = await requireAuthenticatedUser(request, { adminOnly: true });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const ok = await deleteMessage(id, auth.idToken);
    if (!ok) {
      return NextResponse.json({ error: 'Mensagem não encontrada.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Message delete error:', err);
    return NextResponse.json({ error: 'Erro ao eliminar mensagem.' }, { status: 500 });
  }
}
