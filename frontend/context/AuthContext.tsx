'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Cookies from 'js-cookie';
import { authService, User } from '@/services/authService';
import { connectSocket, disconnectSocket } from '@/services/socketService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updatePreferences: (prefs: Partial<User['preferences']>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const saveSession = useCallback((tok: string, usr: User) => {
    Cookies.set('token', tok, { expires: 7, sameSite: 'strict' });
    setToken(tok);
    setUser(usr);
    connectSocket();
  }, []);

  // Restore session from cookie on mount
  useEffect(() => {
    const storedToken = Cookies.get('token');
    if (storedToken) {
      authService
        .getMe()
        .then(({ user: usr }) => {
          setToken(storedToken);
          setUser(usr);
          connectSocket();
        })
        .catch(() => {
          Cookies.remove('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const { token: tok, user: usr } = await authService.login(email, password);
    saveSession(tok, usr);
  };

  const register = async (username: string, email: string, password: string) => {
    const { token: tok, user: usr } = await authService.register(username, email, password);
    saveSession(tok, usr);
  };

  const logout = () => {
    Cookies.remove('token');
    setToken(null);
    setUser(null);
    disconnectSocket();
  };

  const updatePreferences = async (prefs: Partial<User['preferences']>) => {
    const { preferences } = await authService.updatePreferences(prefs);
    setUser((prev) => (prev ? { ...prev, preferences } : prev));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updatePreferences }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
