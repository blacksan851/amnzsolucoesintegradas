import { NextResponse } from 'next/server';
import { createStaffInvite, listUsers } from '@/lib/db';
import { requireAuthenticatedUser } from '@/lib/route-auth';
import { userCreateSchema } from '@/lib/validation';

export async function GET(request) {
  const auth = await requireAuthenticatedUser(request, { adminOnly: true });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const data = await listUsers(auth.idToken);
    return NextResponse.json(data);
  } catch (err) {
    console.error('Users list error:', err);
    return NextResponse.json({ error: 'Erro ao listar utilizadores.' }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await requireAuthenticatedUser(request, { adminOnly: true });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = userCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || 'Dados inválidos.' },
        { status: 400 }
      );
    }

    const result = await createStaffInvite(parsed.data, auth.idToken);
    if (result.error === 'EMAIL_EXISTS') {
      return NextResponse.json(
        { error: 'Este email já está registado ou convidado.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ invite: result.invite }, { status: 201 });
  } catch (err) {
    console.error('Invite create error:', err);
    return NextResponse.json({ error: 'Erro ao autorizar utilizador.' }, { status: 500 });
  }
}
