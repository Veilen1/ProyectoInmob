import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService.js';
import { CAN_PUBLISH_ROLES, TOKEN_KEY } from '../lib/constants.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      let token;
      try {
        token = localStorage.getItem(TOKEN_KEY);
      } catch {
        token = null;
      }
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const me = await authService.getMe();
        if (active) setUser(me);
      } catch {
        try {
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          // ignorar
        }
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    const handleUnauthorized = () => setUser(null);
    window.addEventListener('atelier:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('atelier:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authService.login({ email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    async (payload) => {
      await authService.register(payload);
      return login(payload.email, payload.password);
    },
    [login]
  );

  const updateProfile = useCallback(async (payload) => {
    const updated = await authService.updateProfile(payload);
    setUser(updated);
    return updated;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // El token es stateless: cerramos sesión local igualmente.
    } finally {
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch {
        // ignorar
      }
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      updateProfile,
      logout,
      isAuthenticated: Boolean(user),
      canPublish: Boolean(user && CAN_PUBLISH_ROLES.includes(user.role)),
    }),
    [user, loading, login, register, updateProfile, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};

export default AuthContext;
