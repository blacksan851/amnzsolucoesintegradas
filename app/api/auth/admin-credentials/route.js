import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { signSessionToken } from '@/lib/auth';
import {
  isSameOriginOrAjax,
  setAdminSessionCookie,
} from '@/lib/firebase-server';
import {
  cacheSessionFirebaseToken,
  getAdminCredentialStatus,
  tryFirebaseEmailPasswordSignIn,
  verifyCompanyAdminCredentials,
} from '@/lib/admin-credentials';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getAdminCredentialStatus());
}

export async function POST(request) {
  if (!isSameOriginOrAjax(request)) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Informe o email da empresa e a senha administrativa.' },
        { status: 400 }
      );
    }

    const result = verifyCompanyAdminCredentials(email, password);
    if (!result.ok) {
      if (result.reason === 'NOT_CONFIGURED') {
        return NextResponse.json(
          {
            error:
              'A senha da empresa ainda não foi configurada no servidor. Utilize a opção de definição inicial abaixo ou configure ADMIN_ACCESS_PASSWORD.',
            code: 'NOT_CONFIGURED',
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'Email institucional ou senha administrativa inválidos.' },
        { status: 401 }
      );
    }

    const jti = crypto.randomBytes(12).toString('hex');
    const fbIdToken = await tryFirebaseEmailPasswordSignIn(result.email, password);
    if (fbIdToken) {
      cacheSessionFirebaseToken(jti, fbIdToken);
    }

    const adminUser = {
      uid: 'company_admin',
      id: 'company_admin',
      email: result.email,
      name: 'Administração AMN',
      role: 'ADMIN',
      active: true,
      authMethod: 'company-credentials',
      firebaseLinked: Boolean(fbIdToken),
    };

    const sessionJwt = signSessionToken({
      ...adminUser,
      jti,
    });

    const response = NextResponse.json({ ok: true, user: adminUser });
    setAdminSessionCookie(response, sessionJwt);
    return response;
  } catch (err) {
    console.error('Company admin login error:', err);
    return NextResponse.json(
      { error: 'Não foi possível validar as credenciais da empresa.' },
      { status: 500 }
    );
  }
}
