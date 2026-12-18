'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, logOutFirebase, signInWithGoogle } from '@/lib/firebase';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authorizedUser, setAuthorizedUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [credentialStatus, setCredentialStatus] = useState({
    configured: false,
    source: 'unconfigured',
  });

  const refreshCredentialStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/admin-credentials', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setCredentialStatus({
          configured: Boolean(data.configured),
          source: data.source || 'unconfigured',
        });
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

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
    let active = true;

    fetch('/api/auth/admin-credentials', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setCredentialStatus({
            configured: Boolean(data.configured),
            source: data.source || 'unconfigured',
          });
        }
      })
      .catch(() => {});

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;

      if (!fbUser) {
        setFirebaseUser(null);
        try {
          const res = await fetch('/api/auth/firebase-session', { cache: 'no-store' });
          const sessionData = await res.json().catch(() => ({}));
          if (active) {
            if (
              sessionData?.authenticated &&
              sessionData?.user?.authMethod === 'company-credentials'
            ) {
              setAuthorizedUser(sessionData.user);
            } else {
              setAuthorizedUser(null);
            }
          }
        } catch {
          if (active) setAuthorizedUser(null);
        } finally {
          if (active) setAuthReady(true);
        }
        return;
      }

      try {
        setFirebaseUser(fbUser);
        const verifiedUser = await verifyWithServer(fbUser);
        if (active) {
          setAuthorizedUser(verifiedUser);
          setAuthError('');
        }
      } catch (err) {
        if (active) {
          setFirebaseUser(null);
          setAuthorizedUser(null);
          setAuthError(err.message || 'Sessão sem autorização administrativa.');
        }
      } finally {
        if (active) setAuthReady(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshCredentialStatus]);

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

  async function signInWithCompanyCredentials(email, password) {
    setAuthError('');
    setSigningIn(true);
    try {
      const res = await fetch('/api/auth/admin-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'AMN-Admin',
        },
        body: JSON.stringify({ email, password }),
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === 'NOT_CONFIGURED') {
          await refreshCredentialStatus();
        }
        setAuthError(data.error || 'Email institucional ou senha inválidos.');
        return { ok: false, code: data.code || 'INVALID', error: data.error };
      }

      setAuthorizedUser(data.user);
      setAuthError('');
      return { ok: true, user: data.user };
    } catch {
      setAuthError('Erro de ligação ao validar credenciais.');
      return { ok: false, error: 'Erro de ligação ao servidor.' };
    } finally {
      setSigningIn(false);
    }
  }

  async function claimCompanyPassword(email, password) {
    setAuthError('');
    setSigningIn(true);
    try {
      const res = await fetch('/api/auth/admin-claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'AMN-Admin',
        },
        body: JSON.stringify({ email, password }),
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Não foi possível definir a senha administrativa.');
        await refreshCredentialStatus();
        return { ok: false, error: data.error };
      }

      setCredentialStatus({ configured: true, source: 'claimed' });
      setAuthorizedUser(data.user);
      setAuthError('');
      return { ok: true, user: data.user };
    } catch {
      setAuthError('Erro de ligação ao definir senha.');
      return { ok: false, error: 'Erro de ligação ao servidor.' };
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
    if (auth.currentUser) {
      await logOutFirebase().catch(() => {});
    }
  }

  const getFreshIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        authorizedUser,
        authError,
        signingIn,
        credentialStatus,
        signInAdmin,
        signInWithCompanyCredentials,
        claimCompanyPassword,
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
