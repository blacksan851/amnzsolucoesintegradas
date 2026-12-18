import crypto from 'node:crypto';
import firebaseConfig from '../firebase-applet-config.json';
import { DEFAULT_COMPANY } from './defaults.js';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'albertomateusjr3@gmail.com';
export const ADMIN_SESSION_COOKIE = 'amn_admin_session';

export function getCompanyAdminEmail() {
  const envEmail = process.env.ADMIN_COMPANY_EMAIL;
  if (typeof envEmail === 'string' && envEmail.trim().includes('@')) {
    return envEmail.trim().toLowerCase();
  }
  return (DEFAULT_COMPANY.email || 'geral@amnsolucoesintegradas.com').toLowerCase();
}

export function isBootstrappedAdminEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  return (
    normalized === BOOTSTRAPPED_ADMIN_EMAIL ||
    normalized === getCompanyAdminEmail()
  );
}

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const globalForFirebaseAuth = globalThis;

function getCertCache() {
  if (!globalForFirebaseAuth.__firebaseCertCache) {
    globalForFirebaseAuth.__firebaseCertCache = {
      certs: null,
      expiresAt: 0,
    };
  }
  return globalForFirebaseAuth.__firebaseCertCache;
}

async function fetchGoogleCerts() {
  const cache = getCertCache();
  const now = Date.now();
  if (cache.certs && cache.expiresAt > now) {
    return cache.certs;
  }

  const res = await fetch(GOOGLE_CERTS_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Falha ao obter certificados públicos do Firebase Authentication.');
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;

  const certs = await res.json();
  cache.certs = certs;
  cache.expiresAt = now + maxAgeMs;
  return certs;
}

function decodeBase64UrlJson(segment) {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
}

export async function verifyFirebaseIdToken(idToken) {
  if (!idToken || typeof idToken !== 'string') return null;
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  let header;
  let payload;
  try {
    header = decodeBase64UrlJson(headerB64);
    payload = decodeBase64UrlJson(payloadB64);
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || !header.kid) return null;

  const projectId = firebaseConfig.projectId;
  if (!projectId) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) return null;
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
  if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) return null;
  if (!payload.exp || payload.exp <= nowSec) return null;
  if (payload.iat && payload.iat > nowSec + 300) return null;
  if (payload.auth_time && payload.auth_time > nowSec + 300) return null;
  if (!payload.email || typeof payload.email !== 'string') return null;
  if (payload.email_verified !== true) return null;

  try {
    const certs = await fetchGoogleCerts();
    const pem = certs[header.kid];
    if (!pem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();

    const signatureValid = verifier.verify(pem, Buffer.from(sigB64, 'base64url'));
    if (!signatureValid) return null;
  } catch {
    return null;
  }

  return {
    uid: payload.sub,
    email: payload.email.toLowerCase(),
    name: typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim() : payload.email,
    picture: typeof payload.picture === 'string' ? payload.picture : '',
    emailVerified: true,
    exp: payload.exp,
  };
}

export function isSameOriginOrAjax(request) {
  const origin = request.headers.get('origin');
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost || request.headers.get('host');
  const customHeader = request.headers.get('x-requested-with');

  if (
    customHeader === 'XMLHttpRequest' ||
    customHeader === 'AMN-Admin' ||
    customHeader === 'AMN-Public'
  ) {
    return true;
  }
  if (!origin || !host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export const PUBLIC_MEMBER_COOKIE = 'amn_member_session';

export function setAdminSessionCookie(response, tokenValue) {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(tokenValue)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=43200',
  ];
  response.headers.append('Set-Cookie', parts.join('; '));
}

export function clearAdminSessionCookie(response) {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=0',
  ];
  response.headers.append('Set-Cookie', parts.join('; '));
}

export function setPublicMemberCookie(response, tokenValue) {
  const parts = [
    `${PUBLIC_MEMBER_COOKIE}=${encodeURIComponent(tokenValue)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=2592000',
  ];
  response.headers.append('Set-Cookie', parts.join('; '));
}

export function clearPublicMemberCookie(response) {
  const parts = [
    `${PUBLIC_MEMBER_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=0',
  ];
  response.headers.append('Set-Cookie', parts.join('; '));
}
