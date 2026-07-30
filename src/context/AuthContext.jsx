import { createContext, useEffect, useState, useCallback } from 'react';
import * as authApi from '../api/authApi';
import {
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  setAuthState,
  clearAuthState,
} from '../utils/tokenStorage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    const storedUser = getStoredUser();
    if (token && storedUser) {
      setUser(storedUser);
    }
    setInitializing(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login(email, password);
    const payload = data.data;
    setAuthState(payload);
    const { accessToken, refreshToken, ...userInfo } = payload;
    setUser(userInfo);
    return userInfo;
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // ignore network/logout errors, clear local state regardless
    } finally {
      clearAuthState();
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    initializing,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
