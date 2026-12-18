import { NextResponse } from 'next/server';
import { extractBearerToken } from './auth.js';
import { verifyFirebaseIdToken } from './firebase-server.js';
import { resolveAuthorizedUser } from './db.js';

export async function requireAuthenticatedUser(request, { adminOnly = false } = {}) {
  const idToken = extractBearerToken(request);
  if (!idToken) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Autenticação necessária.' },
        { status: 401 }
      ),
    };
  }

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

  return { user, idToken };
}
