import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api, { User } from '../api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
  loading: boolean;
}

interface RegisterData {
  username: string;
  display_name: string;
  email: string;
  password: string;
  language: string;
  gdpr_consent: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('agora_token');
    const storedUser = localStorage.getItem('agora_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      // Refresh user data
      api.get('/auth/me').then((res) => {
        setUser(res.data.user);
        localStorage.setItem('agora_user', JSON.stringify(res.data.user));
      }).catch(() => {
        localStorage.removeItem('agora_token');
        localStorage.removeItem('agora_user');
        setToken(null);
        setUser(null);
      });
    }
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const res = await api.post('/auth/login', { email, password });
    const { token: t, user: u } = res.data;
    setToken(t);
    setUser(u);
    localStorage.setItem('agora_token', t);
    localStorage.setItem('agora_user', JSON.stringify(u));
  }

  async function register(data: RegisterData) {
    const res = await api.post('/auth/register', data);
    const { token: t, user: u } = res.data;
    setToken(t);
    setUser(u);
    localStorage.setItem('agora_token', t);
    localStorage.setItem('agora_user', JSON.stringify(u));
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('agora_token');
    localStorage.removeItem('agora_user');
  }

  function updateUser(u: User) {
    setUser(u);
    localStorage.setItem('agora_user', JSON.stringify(u));
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
