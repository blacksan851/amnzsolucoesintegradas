import { NextResponse } from 'next/server';
import { createProject, getAdminOverview } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { projectInputSchema } from '@/lib/validation';

export async function GET(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const overview = await getAdminOverview(auth.user, auth.idToken);
    return NextResponse.json({ projects: overview.projects });
  } catch (err) {
    console.error('Projects list error:', err);
    return NextResponse.json({ error: 'Erro ao carregar projectos.' }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = projectInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados do projecto inválidos.' },
        { status: 400 }
      );
    }

    const created = await createProject(parsed.data, auth.idToken);
    return NextResponse.json({ project: created }, { status: 201 });
  } catch (err) {
    console.error('Project create error:', err);
    return NextResponse.json({ error: 'Erro ao criar projecto.' }, { status: 500 });
  }
}
