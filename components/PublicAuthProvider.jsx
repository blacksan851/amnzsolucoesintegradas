'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  logOutFirebase,
  resolveMemberProvider,
  sanitizeHttpsPhotoUrl,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  syncMemberProfile,
  updateFirebaseDisplayName,
} from '@/lib/firebase';

const PublicAuthContext = createContext(null);

function mapPublicFirebaseError(err, fallback) {
  const code = err?.code || '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Autenticação cancelada.';
  }
  if (code === 'auth/popup-blocked') {
    return 'O navegador bloqueou a janela de início de sessão Google. Permita pop-ups e tente novamente.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'O registo por email e palavra-passe aguarda activação na consola Firebase. Pode entrar imediatamente com a sua conta Google.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Este endereço de email já possui conta. Seleccione "Entrar" para aceder.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/user-not-found' ||
    code === 'auth/wrong-password'
  ) {
    return 'Email ou palavra-passe incorrectos.';
  }
  if (code === 'auth/weak-password') {
    return 'A palavra-passe deve ter pelo menos 6 caracteres.';
  }
  if (code === 'auth/invalid-email') {
    return 'Introduza um endereço de email válido.';
  }
  return err?.message || fallback;
}

function buildImmediateProfile(fbUser) {
  const email = fbUser.email || '';
  const fallbackName = email.split('@')[0] || 'Visitante';
  return {
    uid: fbUser.uid,
    displayName: (fbUser.displayName || fallbackName).trim(),
    email,
    photoURL: sanitizeHttpsPhotoUrl(fbUser.photoURL),
    provider: resolveMemberProvider(fbUser),
  };
}

export function PublicAuthProvider({ children }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('login');

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      if (!fbUser) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      const immediate = buildImmediateProfile(fbUser);
      setUser(immediate);
      setAuthReady(true);

      const synced = await syncMemberProfile(fbUser);
      if (active && synced) {
        setUser(synced);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  function openAccountModal(tab = 'login') {
    setAuthError('');
    setModalTab(tab === 'register' ? 'register' : 'login');
    setAccountModalOpen(true);
  }

  function closeAccountModal() {
    setAuthError('');
    setAccountModalOpen(false);
  }

  async function signInGoogle() {
    setAuthError('');
    setBusy(true);
    try {
      const cred = await signInWithGoogle();
      const synced = await syncMemberProfile(cred.user, 'google');
      if (synced) setUser(synced);
      setAccountModalOpen(false);
      return synced;
    } catch (err) {
      setAuthError(mapPublicFirebaseError(err, 'Não foi possível entrar com a conta Google.'));
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function signInEmail(email, password) {
    setAuthError('');
    setBusy(true);
    try {
      const cred = await signInWithEmail(email.trim(), password);
      const synced = await syncMemberProfile(cred.user, 'password');
      if (synced) setUser(synced);
      setAccountModalOpen(false);
      return synced;
    } catch (err) {
      setAuthError(mapPublicFirebaseError(err, 'Não foi possível iniciar sessão.'));
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function registerEmail({ name, email, password }) {
    setAuthError('');
    setBusy(true);
    try {
      const cred = await signUpWithEmail(email.trim(), password, name);
      const synced = await syncMemberProfile(cred.user, 'password');
      if (synced) setUser(synced);
      setAccountModalOpen(false);
      return synced;
    } catch (err) {
      setAuthError(mapPublicFirebaseError(err, 'Não foi possível criar a conta.'));
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function updateProfileName(newName) {
    const cleanName = String(newName || '').trim();
    if (!cleanName) return false;
    setBusy(true);
    try {
      const updated = await updateFirebaseDisplayName(cleanName);
      if (updated) setUser(updated);
      return true;
    } catch (err) {
      setAuthError(mapPublicFirebaseError(err, 'Não foi possível actualizar o nome.'));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function signOutMember() {
    setBusy(true);
    try {
      await logOutFirebase();
      setUser(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicAuthContext.Provider
      value={{
        authReady,
        user,
        busy,
        authError,
        setAuthError,
        accountModalOpen,
        modalTab,
        setModalTab,
        openAccountModal,
        closeAccountModal,
        signInGoogle,
        signInEmail,
        registerEmail,
        updateProfileName,
        signOutMember,
      }}
    >
      {children}
    </PublicAuthContext.Provider>
  );
}

export function usePublicAuth() {
  return useContext(PublicAuthContext);
}
