import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.get('user', null));
  const [authModal, setAuthModal] = useState({ open: false, view: 'login' });

  const persist = useCallback((u) => {
    setUser(u);
    if (u) storage.set('user', u);
    else storage.remove('user');
  }, []);

  const login = useCallback(async (creds) => persist(await authService.login(creds)), [persist]);
  const signup = useCallback(async (data) => persist(await authService.signup(data)), [persist]);
  const loginWithGoogle = useCallback(async () => persist(await authService.loginWithGoogle()), [persist]);
  const requestPasswordReset = useCallback((email) => authService.requestPasswordReset(email), []);

  const logout = useCallback(async () => {
    await authService.logout();
    persist(null);
  }, [persist]);

  const updateProfile = useCallback(
    (patch) => setUser((prev) => {
      const next = { ...prev, ...patch };
      storage.set('user', next);
      return next;
    }),
    [],
  );

  const openAuthModal = useCallback((view = 'login') => setAuthModal({ open: true, view }), []);
  const closeAuthModal = useCallback(() => setAuthModal((m) => ({ ...m, open: false })), []);
  const setAuthView = useCallback((view) => setAuthModal((m) => ({ ...m, view })), []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      login,
      signup,
      loginWithGoogle,
      requestPasswordReset,
      logout,
      updateProfile,
      authModal,
      openAuthModal,
      closeAuthModal,
      setAuthView,
    }),
    [user, login, signup, loginWithGoogle, requestPasswordReset, logout, updateProfile, authModal, openAuthModal, closeAuthModal, setAuthView],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
