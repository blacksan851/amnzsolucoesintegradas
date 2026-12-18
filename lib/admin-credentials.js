import crypto from 'node:crypto';
import firebaseConfig from '../firebase-applet-config.json';
import { hashPassword, verifyPassword } from './auth.js';
import { getCompanyAdminEmail, verifyFirebaseIdToken } from './firebase-server.js';

const globalForAdminCreds = globalThis;

function getCredentialStore() {
  if (!globalForAdminCreds.__amnCompanyAdminCreds) {
    globalForAdminCreds.__amnCompanyAdminCreds = {
      email: null,
      passwordHash: null,
      claimedAt: null,
      firebaseTokensByJti: new Map(),
    };
  }
  return globalForAdminCreds.__amnCompanyAdminCreds;
}

export function hasEnvAdminPassword() {
  return (
    typeof process.env.ADMIN_ACCESS_PASSWORD === 'string' &&
    process.env.ADMIN_ACCESS_PASSWORD.length > 0
  );
}

export function getAdminCredentialStatus() {
  const store = getCredentialStore();
  const envConfigured = hasEnvAdminPassword();
  const claimed = Boolean(store.passwordHash);
  return {
    configured: envConfigured || claimed,
    source: envConfigured ? 'env' : claimed ? 'claimed' : 'unconfigured',
  };
}

function timingSafeComparePlain(inputPassword, expectedPassword) {
  const a = crypto.createHash('sha256').update(String(inputPassword)).digest();
  const b = crypto.createHash('sha256').update(String(expectedPassword)).digest();
  return crypto.timingSafeEqual(a, b);
}

export function claimCompanyAdminCredentials(email, password) {
  if (hasEnvAdminPassword()) {
    return { error: 'ALREADY_CONFIGURED' };
  }
  const store = getCredentialStore();
  if (store.passwordHash) {
    return { error: 'ALREADY_CLAIMED' };
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();
  const allowedEmail = getCompanyAdminEmail();
  if (normalizedEmail !== allowedEmail) {
    return { error: 'INVALID_COMPANY_EMAIL' };
  }

  if (!password || String(password).length < 6) {
    return { error: 'WEAK_PASSWORD' };
  }

  store.email = allowedEmail;
  store.passwordHash = hashPassword(String(password));
  store.claimedAt = new Date().toISOString();
  return { ok: true };
}

export function verifyCompanyAdminCredentials(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const allowedEmail = getCompanyAdminEmail();
  if (!normalizedEmail || normalizedEmail !== allowedEmail) {
    return { ok: false, reason: 'INVALID_CREDENTIALS' };
  }

  if (hasEnvAdminPassword()) {
    const valid = timingSafeComparePlain(password, process.env.ADMIN_ACCESS_PASSWORD);
    return valid
      ? { ok: true, email: allowedEmail }
      : { ok: false, reason: 'INVALID_CREDENTIALS' };
  }

  const store = getCredentialStore();
  if (!store.passwordHash) {
    return { ok: false, reason: 'NOT_CONFIGURED' };
  }

  const valid = verifyPassword(String(password || ''), store.passwordHash);
  return valid
    ? { ok: true, email: allowedEmail }
    : { ok: false, reason: 'INVALID_CREDENTIALS' };
}

export async function tryFirebaseEmailPasswordSignIn(email, password) {
  try {
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.idToken) return null;
    const verified = await verifyFirebaseIdToken(data.idToken);
    return verified ? data.idToken : null;
  } catch {
    return null;
  }
}

export function cacheSessionFirebaseToken(jti, idToken) {
  if (!jti || !idToken) return;
  const store = getCredentialStore();
  store.firebaseTokensByJti.set(jti, {
    idToken,
    expiresAt: Date.now() + 55 * 60 * 1000,
  });
}

export function getCachedSessionFirebaseToken(jti) {
  if (!jti) return null;
  const store = getCredentialStore();
  const entry = store.firebaseTokensByJti.get(jti);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    store.firebaseTokensByJti.delete(jti);
    return null;
  }
  return entry.idToken;
}

export function clearCachedSessionFirebaseToken(jti) {
  if (!jti) return;
  const store = getCredentialStore();
  store.firebaseTokensByJti.delete(jti);
}
