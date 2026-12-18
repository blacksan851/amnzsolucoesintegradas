import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '@/lib/auth';
import {
  clearPublicMemberCookie,
  isBootstrappedAdminEmail,
  isSameOriginOrAjax,
  PUBLIC_MEMBER_COOKIE,
  setPublicMemberCookie,
} from '@/lib/firebase-server';

export const dynamic = 'force-dynamic';

const globalForPublicAccounts = globalThis;

function getPublicAccountsStore() {
  if (!globalForPublicAccounts.__amnPublicMemberAccounts) {
    globalForPublicAccounts.__amnPublicMemberAccounts = new Map();
  }
  return globalForPublicAccounts.__amnPublicMemberAccounts;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 180;
}

function toPublicUser(account) {
  return {
    uid: account.uid,
    displayName: account.displayName,
    email: account.email,
    photoURL: '',
    provider: 'password',
    authSource: 'server-member',
  };
}

function issueMemberResponse(account, status = 200) {
  const user = toPublicUser(account);
  const jwt = signSessionToken({
    id: account.uid,
    email: account.email,
    name: account.displayName,
    role: 'MEMBER',
    tokenType: 'public-member',
    authMethod: 'public-password',
  });
  const response = NextResponse.json({ ok: true, user }, { status });
  setPublicMemberCookie(response, jwt);
  return response;
}

export async function GET(request) {
  const tokenCookie = request.cookies.get(PUBLIC_MEMBER_COOKIE)?.value;
  if (!tokenCookie) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  const claims = verifySessionToken(decodeURIComponent(tokenCookie));
  if (!claims || claims.tokenType !== 'public-member' || claims.role !== 'MEMBER') {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const store = getPublicAccountsStore();
  const stored = store.get(String(claims.email || '').toLowerCase());
  return NextResponse.json({
    authenticated: true,
    user: {
      uid: claims.sub,
      displayName: stored?.displayName || claims.name || 'Visitante',
      email: claims.email,
      photoURL: '',
      provider: 'password',
      authSource: 'server-member',
    },
  });
}

export async function POST(request) {
  if (!isSameOriginOrAjax(request)) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const action = body.action === 'register' ? 'register' : 'login';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rawName = typeof body.name === 'string' ? body.name.trim() : '';

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Introduza um endereço de email válido.' },
        { status: 400 }
      );
    }

    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { error: 'A palavra-passe deve ter entre 6 e 128 caracteres.' },
        { status: 400 }
      );
    }

    const store = getPublicAccountsStore();

    if (action === 'register') {
      if (isBootstrappedAdminEmail(email)) {
        return NextResponse.json(
          { error: 'Este email institucional é reservado à administração.' },
          { status: 403 }
        );
      }
      if (rawName.length < 2 || rawName.length > 120) {
        return NextResponse.json(
          { error: 'Indique o seu nome completo (mínimo 2 caracteres).' },
          { status: 400 }
        );
      }
      if (store.has(email)) {
        return NextResponse.json(
          { error: 'Este endereço de email já possui conta. Seleccione "Entrar" para aceder.' },
          { status: 409 }
        );
      }

      const account = {
        uid: `member_${crypto.randomBytes(8).toString('hex')}`,
        email,
        displayName: rawName,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      store.set(email, account);
      return issueMemberResponse(account, 201);
    }

    const existing = store.get(email);
    if (!existing || !verifyPassword(password, existing.passwordHash)) {
      return NextResponse.json(
        { error: 'Email ou palavra-passe incorrectos.' },
        { status: 401 }
      );
    }

    return issueMemberResponse(existing, 200);
  } catch (err) {
    console.error('Public account auth error:', err);
    return NextResponse.json(
      { error: 'Não foi possível processar a sua conta de visitante.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  if (!isSameOriginOrAjax(request)) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 });
  }

  const tokenCookie = request.cookies.get(PUBLIC_MEMBER_COOKIE)?.value;
  if (!tokenCookie) {
    return NextResponse.json({ error: 'Sessão não iniciada.' }, { status: 401 });
  }
  const claims = verifySessionToken(decodeURIComponent(tokenCookie));
  if (!claims || claims.tokenType !== 'public-member' || claims.role !== 'MEMBER') {
    return NextResponse.json({ error: 'Sessão inválida ou expirada.' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const cleanName = typeof body.displayName === 'string' ? body.displayName.trim().slice(0, 120) : '';
  if (cleanName.length < 2) {
    return NextResponse.json(
      { error: 'Indique um nome válido (mínimo 2 caracteres).' },
      { status: 400 }
    );
  }

  const store = getPublicAccountsStore();
  const normalizedEmail = String(claims.email || '').toLowerCase();
  const existing = store.get(normalizedEmail) || {
    uid: claims.sub,
    email: normalizedEmail,
    displayName: cleanName,
  };
  existing.displayName = cleanName;
  if (existing.passwordHash) {
    store.set(normalizedEmail, existing);
  }

  return issueMemberResponse(existing, 200);
}

export async function DELETE(request) {
  if (!isSameOriginOrAjax(request)) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  clearPublicMemberCookie(response);
  return response;
}
