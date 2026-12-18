'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, logOutFirebase, signInWithGoogle } from '@/lib/firebase';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authorizedUser, setAuthorizedUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  async function verifyWithServer(fbUser) {
    const idToken = await fbUser.getIdToken();
    const res = await fetch('/api/auth/firebase-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
        'X-Requested-With': 'AMN-Admin',
      },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      await logOutFirebase().catch(() => {});
      await fetch('/api/auth/firebase-session', {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'AMN-Admin' },
      }).catch(() => {});
      throw new Error(data.error || 'Acesso administrativo não autorizado.');
    }
    return data.user;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setFirebaseUser(null);
        setAuthorizedUser(null);
        setAuthReady(true);
        return;
      }

      try {
        setFirebaseUser(fbUser);
        const verifiedUser = await verifyWithServer(fbUser);
        setAuthorizedUser(verifiedUser);
        setAuthError('');
      } catch (err) {
        setFirebaseUser(null);
        setAuthorizedUser(null);
        setAuthError(err.message || 'Sessão sem autorização administrativa.');
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  async function signInAdmin() {
    setAuthError('');
    setSigningIn(true);
    try {
      const cred = await signInWithGoogle();
      const verifiedUser = await verifyWithServer(cred.user);
      setFirebaseUser(cred.user);
      setAuthorizedUser(verifiedUser);
      return verifiedUser;
    } catch (err) {
      const msg =
        err?.code === 'auth/popup-closed-by-user'
          ? 'Autenticação cancelada pelo utilizador.'
          : err?.message || 'Não foi possível autenticar com o Firebase.';
      setAuthError(msg);
      return null;
    } finally {
      setSigningIn(false);
    }
  }

  async function signOutAdmin() {
    setAuthorizedUser(null);
    setFirebaseUser(null);
    await fetch('/api/auth/firebase-session', {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'AMN-Admin' },
    }).catch(() => {});
    await logOutFirebase().catch(() => {});
  }

  async function getFreshIdToken() {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }

  return (
    <AdminAuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        authorizedUser,
        authError,
        signingIn,
        signInAdmin,
        signOutAdmin,
        getFreshIdToken,
        setAuthError,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth deve ser utilizado dentro de AdminAuthProvider.');
  }
  return ctx;
}
