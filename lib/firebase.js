'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch(() => {});
}

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Verifique a configuração do Firebase.');
    }
  }
}

if (typeof window !== 'undefined') {
  testConnection();
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signUpWithEmail(email, password, displayName) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const cleanName = typeof displayName === 'string' ? displayName.trim().slice(0, 120) : '';
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName });
  }
  return cred;
}

export async function signInWithEmail(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function updateFirebaseDisplayName(displayName) {
  if (!auth.currentUser) {
    throw new Error('Sessão não iniciada.');
  }
  const cleanName = String(displayName || '').trim().slice(0, 120);
  if (!cleanName) {
    throw new Error('Indique um nome válido.');
  }
  await updateProfile(auth.currentUser, { displayName: cleanName });
  return syncMemberProfile(auth.currentUser);
}

export async function logOutFirebase() {
  return signOut(auth);
}

export function resolveMemberProvider(fbUser, explicitProvider = null) {
  if (explicitProvider === 'google' || explicitProvider === 'password') {
    return explicitProvider;
  }
  const hasGoogle = fbUser?.providerData?.some((p) => p?.providerId === 'google.com');
  return hasGoogle ? 'google' : 'password';
}

export function sanitizeHttpsPhotoUrl(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') && trimmed.length <= 1000) {
    return trimmed;
  }
  return '';
}

export async function syncMemberProfile(fbUser, explicitProvider = null) {
  if (!fbUser || !fbUser.uid || !fbUser.email) return null;

  const provider = resolveMemberProvider(fbUser, explicitProvider);
  const safePhoto = sanitizeHttpsPhotoUrl(fbUser.photoURL);
  const fallbackName = fbUser.email.split('@')[0] || 'Visitante';
  const safeDisplayName = (fbUser.displayName || fallbackName).trim().slice(0, 120) || 'Visitante';
  const normalizedEmail = fbUser.email.toLowerCase();

  try {
    const profileRef = doc(db, 'member_profiles', fbUser.uid);
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, {
        uid: fbUser.uid,
        displayName: safeDisplayName,
        email: normalizedEmail,
        photoURL: safePhoto,
        provider,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        uid: fbUser.uid,
        displayName: safeDisplayName,
        email: normalizedEmail,
        photoURL: safePhoto,
        provider,
      };
    }

    const existing = snap.data() || {};
    const resolvedPhoto = safePhoto || sanitizeHttpsPhotoUrl(existing.photoURL);
    const resolvedName =
      (fbUser.displayName && fbUser.displayName.trim().slice(0, 120)) ||
      existing.displayName ||
      safeDisplayName;

    await setDoc(
      profileRef,
      {
        displayName: resolvedName,
        photoURL: resolvedPhoto,
        provider,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return {
      uid: fbUser.uid,
      displayName: resolvedName,
      email: normalizedEmail,
      photoURL: resolvedPhoto,
      provider,
    };
  } catch {
    return {
      uid: fbUser.uid,
      displayName: safeDisplayName,
      email: normalizedEmail,
      photoURL: safePhoto,
      provider,
    };
  }
}
