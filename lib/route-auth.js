import { NextResponse } from 'next/server';
import { extractBearerToken, verifySessionToken } from './auth.js';
import {
  ADMIN_SESSION_COOKIE,
  isSameOriginOrAjax,
  verifyFirebaseIdToken,
} from './firebase-server.js';
import { getCachedSessionFirebaseToken } from './admin-credentials.js';
import { resolveAuthorizedUser } from './db.js';

export async function requireAuthenticatedUser(request, { adminOnly = false } = {}) {
  const idToken = extractBearerToken(request);
  if (idToken) {
    const claims = await verifyFirebaseIdToken(idToken);
    if (!claims) {
      return {
        errorResponse: NextResponse.json(
          { error: 'Token Firebase inválido, expirado ou email não verificado.' },
          { status: 401 }
        ),
      };
    }

    const user = await resolveAuthorizedUser(claims, idToken);
    if (!user || !user.active) {
      return {
        errorResponse: NextResponse.json(
          { error: 'Acesso negado: conta sem autorização administrativa activa.' },
          { status: 403 }
        ),
      };
    }

    if (adminOnly && user.role !== 'ADMIN') {
      return {
        errorResponse: NextResponse.json(
          { error: 'Permissões de Administrador necessárias para esta acção.' },
          { status: 403 }
        ),
      };
    }

    return {
      user: { ...user, authMethod: 'firebase-google', firebaseLinked: true },
      idToken,
    };
  }

  const tokenCookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!tokenCookie) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Autenticação necessária.' },
        { status: 401 }
      ),
    };
  }

  if (!isSameOriginOrAjax(request)) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Origem da requisição administrativa não autorizada.' },
        { status: 403 }
      ),
    };
  }

  const claims = verifySessionToken(decodeURIComponent(tokenCookie));
  if (
    !claims ||
    claims.tokenType === 'public-member' ||
    (claims.role !== 'ADMIN' && claims.role !== 'EDITOR')
  ) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Sessão administrativa inválida ou expirada.' },
        { status: 401 }
      ),
    };
  }

  if (adminOnly && claims.role !== 'ADMIN') {
    return {
      errorResponse: NextResponse.json(
        { error: 'Permissões de Administrador necessárias para esta acção.' },
        { status: 403 }
      ),
    };
  }

  const cachedIdToken = getCachedSessionFirebaseToken(claims.jti);
  return {
    user: {
      uid: claims.sub,
      id: claims.sub,
      email: claims.email,
      name: claims.name,
      role: claims.role,
      active: true,
      authMethod: claims.authMethod || 'company-credentials',
      firebaseLinked: Boolean(cachedIdToken),
    },
    idToken: cachedIdToken,
  };
}

export function handleAdminRouteError(err, fallbackMessage, auth = null) {
  const msg = String(err?.message || '');
  if (
    msg.includes('(403)') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('(401)')
  ) {
    return NextResponse.json(
      {
        error: auth?.idToken
          ? 'Permissão negada no Cloud Firestore para esta conta.'
          : 'Sessão da empresa activa, mas a escrita no Cloud Firestore requer verificação adicional via Google Auth autorizado no painel.',
        code: 'FIRESTORE_PERMISSION_REQUIRED',
      },
      { status: 403 }
    );
  }
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
