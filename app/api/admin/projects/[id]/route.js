import { NextResponse } from 'next/server';
import { deleteProject, updateProject } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { projectInputSchema } from '@/lib/validation';

export async function PATCH(request, context) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = projectInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados do projecto inválidos.' },
        { status: 400 }
      );
    }

    const updated = await updateProject(id, parsed.data, auth.idToken);
    if (!updated) {
      return NextResponse.json({ error: 'Projecto não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ project: updated });
  } catch (err) {
    console.error('Project update error:', err);
    return NextResponse.json({ error: 'Erro ao actualizar projecto.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const ok = await deleteProject(id, auth.idToken);
    if (!ok) {
      return NextResponse.json({ error: 'Projecto não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Project delete error:', err);
    return NextResponse.json({ error: 'Erro ao eliminar projecto.' }, { status: 500 });
  }
}
