import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { signSessionToken } from '@/lib/auth';
import {
  getCompanyAdminEmail,
  isSameOriginOrAjax,
  setAdminSessionCookie,
} from '@/lib/firebase-server';
import {
  cacheSessionFirebaseToken,
  claimCompanyAdminCredentials,
  tryFirebaseEmailPasswordSignIn,
} from '@/lib/admin-credentials';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!isSameOriginOrAjax(request)) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const claimResult = claimCompanyAdminCredentials(email, password);
    if (!claimResult.ok) {
      if (
        claimResult.error === 'ALREADY_CONFIGURED' ||
        claimResult.error === 'ALREADY_CLAIMED'
      ) {
        return NextResponse.json(
          { error: 'A senha administrativa da empresa já se encontra definida.' },
          { status: 403 }
        );
      }
      if (claimResult.error === 'INVALID_COMPANY_EMAIL') {
        return NextResponse.json(
          { error: 'Utilize o email institucional autorizado da empresa.' },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: 'A senha deve ter pelo menos 6 caracteres.' },
        { status: 400 }
      );
    }

    const allowedEmail = getCompanyAdminEmail();
    const jti = crypto.randomBytes(12).toString('hex');
    const fbIdToken = await tryFirebaseEmailPasswordSignIn(allowedEmail, password);
    if (fbIdToken) {
      cacheSessionFirebaseToken(jti, fbIdToken);
    }

    const adminUser = {
      uid: 'company_admin',
      id: 'company_admin',
      email: allowedEmail,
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

    const response = NextResponse.json({ ok: true, user: adminUser }, { status: 201 });
    setAdminSessionCookie(response, sessionJwt);
    return response;
  } catch (err) {
    console.error('Company admin claim error:', err);
    return NextResponse.json(
      { error: 'Não foi possível definir a senha administrativa.' },
      { status: 500 }
    );
  }
}
