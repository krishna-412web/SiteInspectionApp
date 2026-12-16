import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { clearUser, getSavedUser, saveUser } from '../../handler/Storage';
import { clearToken, getToken, saveToken } from '../../handler/Token';
import type { User } from '../../types/User';

type AuthState = {
  user: User | null;
  isRestoring: boolean;
  restoreError: string | null;
  signIn: (user: User, token: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const busy = useRef(true);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    let active = true;
    async function restore() {
      try {
        const savedToken = await getToken();
        if (!active) {
          return;
        }
        const savedUser = getSavedUser();
        if (savedToken && savedUser && savedToken.userId === savedUser.id) {
          setUser(savedUser);
        } else {
          if (savedToken || savedUser) {
            await clearToken();
          }
          clearUser(savedUser?.id ?? savedToken?.userId);
        }
      } catch {
        if (active) {
          setRestoreError("Couldn't restore your login. Please log in again.");
        }
      } finally {
        if (active) {
          busy.current = false;
          setIsRestoring(false);
        }
      }
    }
    void restore();
    return () => {
      active = false;
      mounted.current = false;
    };
  }, []);

  async function signIn(nextUser: User, token: string) {
    if (busy.current) {
      throw new Error('A session operation is already running.');
    }
    busy.current = true;
    try {
      clearUser();
      await saveToken(nextUser.id, token);
      try {
        saveUser(nextUser);
      } catch (cause) {
        try {
          await clearToken();
        } finally {
          clearUser(nextUser.id);
        }
        throw cause;
      }
      if (mounted.current) {
        setRestoreError(null);
        setUser(nextUser);
      }
    } finally {
      busy.current = false;
    }
  }

  async function signOut() {
    if (busy.current) {
      throw new Error('A session operation is already running.');
    }
    busy.current = true;
    try {
      await clearToken();
      clearUser(user?.id);
      if (mounted.current) {
        setUser(null);
        setRestoreError(null);
      }
    } finally {
      busy.current = false;
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, isRestoring, restoreError, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return context;
}
