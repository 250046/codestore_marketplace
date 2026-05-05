import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../lib/api';

interface User {
  id: number;
  email: string;
  full_name: string | null;
  profile_picture: string | null;
  is_admin: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    // Accept OAuth token from query/hash even if callback path is not matched.
    const searchParams = new URLSearchParams(window.location.search);
    const hashString = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;
    const hashParams = new URLSearchParams(hashString);
    const tokenFromUrl =
      searchParams.get('token') ||
      searchParams.get('access_token') ||
      hashParams.get('token') ||
      hashParams.get('access_token');

    if (tokenFromUrl) {
      localStorage.setItem('access_token', tokenFromUrl);
      searchParams.delete('token');
      searchParams.delete('access_token');
      hashParams.delete('token');
      hashParams.delete('access_token');

      const cleanSearch = searchParams.toString();
      const cleanHash = hashParams.toString();
      const cleanUrl = `${window.location.pathname}${
        cleanSearch ? `?${cleanSearch}` : ''
      }${cleanHash ? `#${cleanHash}` : ''}`;
      window.history.replaceState({}, document.title, cleanUrl);
    }

    const tokenAtStart = localStorage.getItem('access_token');
    if (!tokenAtStart) {
      console.log('[Auth] No token found');
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      console.log('[Auth] Verifying token...');
      const userData = await api.auth.getCurrentUser();
      console.log('[Auth] User loaded:', userData?.email);
      setUser(userData);
    } catch (error) {
      console.error('[Auth] Auth check failed:', error);
      // Only clear the token on an actual auth failure (401). Network errors or
      // an aborted fetch (e.g. when the OAuth callback page navigates away
      // mid-request) should leave the token in place so the next page load can
      // retry it.
      const status = (error as { status?: number } | undefined)?.status;
      if (status === 401) {
        const currentToken = localStorage.getItem('access_token');
        if (currentToken === tokenAtStart) {
          localStorage.removeItem('access_token');
        }
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = () => {
    api.auth.loginWithGoogle();
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('access_token');
      window.location.href = '/';
    }
  };

  const refreshUser = async () => {
    try {
      const userData = await api.auth.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
