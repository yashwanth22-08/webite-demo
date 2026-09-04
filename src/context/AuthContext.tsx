import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, ActiveSession } from '../types/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  csrfToken: string | null;
  refreshUser: () => Promise<void>;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; user?: User; require2FA?: boolean; challengeToken?: string; error?: string }>;
  login2FA: (challengeToken: string, code: string, isBackupCode?: boolean) => Promise<{ success: boolean; user?: User; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; user?: User; demoToken?: string; error?: string }>;
  logout: () => Promise<void>;
  verifyEmail: (token: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  resendVerification: (email?: string) => Promise<{ success: boolean; demoToken?: string; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; demoResetToken?: string; message?: string; error?: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  updateProfile: (name: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  setup2FA: () => Promise<{ success: boolean; secret?: string; qrCodeDataUrl?: string; backupCodes?: string[]; error?: string }>;
  confirm2FA: (code: string) => Promise<{ success: boolean; error?: string }>;
  disable2FA: (password: string) => Promise<{ success: boolean; error?: string }>;
  getSessions: () => Promise<ActiveSession[]>;
  revokeSession: (sessionId: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  // Fetch CSRF token
  const fetchCsrfToken = useCallback(async (): Promise<string | null> => {
    try {
      const res = await fetch('/api/auth/csrf', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setCsrfToken(data.csrfToken);
        return data.csrfToken;
      }
    } catch (err) {
      console.error('Failed to retrieve CSRF token:', err);
    }
    return null;
  }, []);

  // Fetch current user from session cookie or localStorage token
  const refreshUser = useCallback(async () => {
    try {
      const storedToken = localStorage.getItem('webcraft_token');
      const headers: Record<string, string> = {};
      if (storedToken) {
        headers['Authorization'] = `Bearer ${storedToken}`;
      }

      const res = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
        headers,
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (!data.user && storedToken) {
          localStorage.removeItem('webcraft_token');
        }
      } else {
        setUser(null);
        if (storedToken) {
          localStorage.removeItem('webcraft_token');
        }
      }
    } catch (err) {
      console.error('Failed to fetch auth session:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCsrfToken();
    refreshUser();
  }, [fetchCsrfToken, refreshUser]);

  // Helper for authenticated API calls with CSRF token and Bearer token
  const secureFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
    let token = csrfToken;
    if (!token && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method?.toUpperCase() || '')) {
      token = await fetchCsrfToken();
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['x-csrf-token'] = token;
    }

    const storedToken = localStorage.getItem('webcraft_token');
    if (storedToken && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${storedToken}`;
    }

    return fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  };

  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    try {
      const res = await secureFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Authentication failed' };
      }

      if (data.require2FA) {
        return {
          success: true,
          require2FA: true,
          challengeToken: data.challengeToken,
        };
      }

      if (data.token) {
        localStorage.setItem('webcraft_token', data.token);
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const login2FA = async (challengeToken: string, code: string, isBackupCode: boolean = false) => {
    try {
      const res = await secureFetch('/api/auth/login-2fa', {
        method: 'POST',
        body: JSON.stringify({ challengeToken, code, isBackupCode }),
      });
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || '2FA verification failed' };
      }

      if (data.token) {
        localStorage.setItem('webcraft_token', data.token);
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Network error during 2FA verification.' };
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    try {
      const res = await secureFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Account creation failed' };
      }

      if (data.token) {
        localStorage.setItem('webcraft_token', data.token);
      }
      setUser(data.user);
      return { success: true, user: data.user, demoToken: data.demoVerificationToken };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await secureFetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('webcraft_token');
      setUser(null);
    }
  };

  const verifyEmail = async (token: string) => {
    try {
      const res = await secureFetch('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to verify email.' };
      }
      if (data.user) {
        setUser(data.user);
      }
      return { success: true, message: data.message };
    } catch {
      return { success: false, error: 'Network error while verifying email.' };
    }
  };

  const resendVerification = async (email?: string) => {
    try {
      const res = await secureFetch('/api/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      return { success: true, demoToken: data.demoVerificationToken };
    } catch {
      return { success: false, error: 'Failed to request verification link.' };
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      const res = await secureFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      return {
        success: true,
        message: data.message,
        demoResetToken: data.demoResetToken,
      };
    } catch {
      return { success: false, error: 'Network error. Please try again later.' };
    }
  };

  const resetPassword = async (token: string, newPassword: string) => {
    try {
      const res = await secureFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Password reset failed.' };
      }
      return { success: true, message: data.message };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const updateProfile = async (name: string, phone: string) => {
    try {
      const res = await secureFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Profile update failed' };
      }
      setUser(data.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error updating profile.' };
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      const res = await secureFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to change password' };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'Network error changing password.' };
    }
  };

  const setup2FA = async () => {
    try {
      const res = await secureFetch('/api/auth/2fa/setup', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not initiate 2FA setup' };
      }
      return {
        success: true,
        secret: data.secret,
        qrCodeDataUrl: data.qrCodeDataUrl,
        backupCodes: data.backupCodes,
      };
    } catch {
      return { success: false, error: 'Network error generating 2FA credentials.' };
    }
  };

  const confirm2FA = async (code: string) => {
    try {
      const res = await secureFetch('/api/auth/2fa/confirm', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid 2FA code' };
      }
      setUser(data.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error confirming 2FA.' };
    }
  };

  const disable2FA = async (password: string) => {
    try {
      const res = await secureFetch('/api/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to disable 2FA' };
      }
      setUser(data.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error disabling 2FA.' };
    }
  };

  const getSessions = async (): Promise<ActiveSession[]> => {
    try {
      const res = await secureFetch('/api/auth/sessions', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        return data.sessions || [];
      }
    } catch (err) {
      console.error('Failed to get active sessions:', err);
    }
    return [];
  };

  const revokeSession = async (sessionId: string) => {
    try {
      const res = await secureFetch(`/api/auth/sessions/${sessionId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to terminate session' };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'Network error terminating session.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        csrfToken,
        refreshUser,
        login,
        login2FA,
        signup,
        logout,
        verifyEmail,
        resendVerification,
        forgotPassword,
        resetPassword,
        updateProfile,
        changePassword,
        setup2FA,
        confirm2FA,
        disable2FA,
        getSessions,
        revokeSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
