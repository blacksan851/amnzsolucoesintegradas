import { NextResponse } from 'next/server';
import { extractBearerToken, signSessionToken, verifySessionToken } from '@/lib/auth';
import {
  ADMIN_SESSION_COOKIE,
  clearAdminSessionCookie,
  isSameOriginOrAjax,
  setAdminSessionCookie,
  verifyFirebaseIdToken,
} from '@/lib/firebase-server';
import {
  clearCachedSessionFirebaseToken,
  getCachedSessionFirebaseToken,
} from '@/lib/admin-credentials';
import { resolveAuthorizedUser } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const tokenCookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!tokenCookie) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  const claims = verifySessionToken(decodeURIComponent(tokenCookie));
  if (
    !claims ||
    claims.tokenType === 'public-member' ||
    (claims.role !== 'ADMIN' && claims.role !== 'EDITOR')
  ) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  const authMethod = claims.authMethod || 'firebase-google';
  const firebaseLinked =
    authMethod === 'firebase-google' || Boolean(getCachedSessionFirebaseToken(claims.jti));
  return NextResponse.json({
    authenticated: true,
    user: {
      uid: claims.sub,
      id: claims.sub,
      email: claims.email,
      name: claims.name,
      role: claims.role,
      authMethod,
      firebaseLinked,
    },
  });
}

export async function POST(request) {
  if (!isSameOriginOrAjax(request)) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 });
  }

  try {
    let idToken = extractBearerToken(request);
    if (!idToken) {
      const body = await request.json().catch(() => ({}));
      if (typeof body.idToken === 'string') {
        idToken = body.idToken.trim();
      }
    }

    if (!idToken) {
      return NextResponse.json({ error: 'Token Firebase obrigatório.' }, { status: 400 });
    }

    const claims = await verifyFirebaseIdToken(idToken);
    if (!claims) {
      return NextResponse.json(
        { error: 'Sessão Firebase inválida, expirada ou email não verificado.' },
        { status: 401 }
      );
    }

    const authorizedUser = await resolveAuthorizedUser(claims, idToken);
    if (!authorizedUser || !authorizedUser.active) {
      const res = NextResponse.json(
        {
          error:
            'Acesso negado: esta conta Google não tem permissões de Administrador ou Editor autorizadas.',
        },
        { status: 403 }
      );
      clearAdminSessionCookie(res);
      return res;
    }

    const sessionJwt = signSessionToken({
      id: authorizedUser.uid,
      email: authorizedUser.email,
      name: authorizedUser.name,
      role: authorizedUser.role,
      authMethod: 'firebase-google',
    });

    const response = NextResponse.json({
      ok: true,
      user: { ...authorizedUser, authMethod: 'firebase-google', firebaseLinked: true },
    });
    setAdminSessionCookie(response, sessionJwt);
    return response;
  } catch (err) {
    console.error('Firebase session error:', err);
    return NextResponse.json(
      { error: 'Não foi possível validar a sessão administrativa.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  if (!isSameOriginOrAjax(request)) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 });
  }
  const tokenCookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (tokenCookie) {
    const claims = verifySessionToken(decodeURIComponent(tokenCookie));
    if (claims?.jti) {
      clearCachedSessionFirebaseToken(claims.jti);
    }
  }
  const response = NextResponse.json({ ok: true });
  clearAdminSessionCookie(response);
  return response;
}

