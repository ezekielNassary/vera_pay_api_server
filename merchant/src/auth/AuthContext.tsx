import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Role = 'merchant' | 'admin';

export type Session = {
  token: string;
  email: string;
  name: string;
  role: Role;
  merchantId?: string;
  issuedAt: number;
};

const STORAGE_KEY = 'verapay.session';
const DEMO_PASSWORD_MIN = 4;

const ROLE: Role = import.meta.env.VITE_APP_ROLE === 'admin' ? 'admin' : 'merchant';
const MERCHANT_ID: string = import.meta.env.VITE_MERCHANT_ID ?? 'VPM000042';

type AuthValue = {
  session: Session | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

function readSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed && parsed.token && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

function displayName(email: string): string {
  return email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession);

  /**
   * DEMO AUTH — no credentials are checked.
   *
   * Replace the body with a call to the real endpoint once it exists:
   *   const data = await apiRequest<{ token: string; user: ... }>('/api/v1/auth/login', {
   *     method: 'POST',
   *     body: { email, password },
   *   });
   * Keep the same Session shape so the rest of the app does not change.
   */
  const signIn = useCallback(async (email: string, password: string) => {
    const normalised = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalised)) {
      throw new Error('Enter a valid email address.');
    }
    if (password.trim().length < DEMO_PASSWORD_MIN) {
      throw new Error(`Demo mode: any password with at least ${DEMO_PASSWORD_MIN} characters.`);
    }

    await new Promise((resolve) => window.setTimeout(resolve, 400));

    const next: Session = {
      token: `demo.${window.btoa(normalised)}.${Date.now()}`,
      email: normalised,
      name: displayName(normalised),
      role: ROLE,
      ...(ROLE === 'merchant' ? { merchantId: MERCHANT_ID } : {}),
      issuedAt: Date.now(),
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
