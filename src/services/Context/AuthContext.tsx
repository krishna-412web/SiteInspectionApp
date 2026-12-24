import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import { clearUser, getSavedUser, saveUser } from '../../handler/Storage';
import { clearToken, getToken, saveToken } from '../../handler/Token';
import type { User } from '../../types/User';

export type AuthSession = { userId: number };

type AuthState = {
  user: User | null;
  isRestoring: boolean;
  restoreError: string | null;
  signIn: (user: User, token: string) => Promise<void>;
  signOut: () => Promise<void>;
  session: AuthSession | null;
  getActiveSession: () => AuthSession | null;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const sessionRef = useRef<AuthSession | null>(null);
  const getActiveSession = useCallback(() => sessionRef.current, []);
  const publishSession = useCallback((next: AuthSession | null) => {
    sessionRef.current = next;
    setSession(next);
  }, []);
  const busy = useRef(true);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    let active = true;
    const restore = async () => {
      try {
        const savedToken = await getToken();
        if (!active) {
          return;
        }
        const savedUser = getSavedUser();
        if (savedToken && savedUser) {
          publishSession({ userId: savedUser.id });
          setUser(savedUser);
        } else {
          if (savedToken || savedUser) {
            await clearToken();
          }
          clearUser();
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
    };
    restore();
    return () => {
      active = false;
      mounted.current = false;
      sessionRef.current = null;
    };
  }, [publishSession]);

  const signIn = async (nextUser: User, token: string) => {
    if (busy.current) {
      throw new Error('A session operation is already running.');
    }
    busy.current = true;
    try {
      clearUser();
      await saveToken(token);
      try {
        saveUser(nextUser);
      } catch (cause) {
        try {
          await clearToken();
        } finally {
          clearUser();
        }
        throw cause;
      }
      if (mounted.current) {
        setRestoreError(null);
        publishSession({ userId: nextUser.id });
        setUser(nextUser);
      }
    } finally {
      busy.current = false;
    }
  };

  const signOut = async () => {
    if (busy.current) {
      throw new Error('A session operation is already running.');
    }
    busy.current = true;
    const previousSession = sessionRef.current;
    publishSession(null);
    try {
      await clearToken();
      clearUser();
      if (mounted.current) {
        setUser(null);
        setRestoreError(null);
      }
    } catch (cause) {
      if (mounted.current) {
        publishSession(
          previousSession ? { userId: previousSession.userId } : null,
        );
      }
      throw cause;
    } finally {
      busy.current = false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isRestoring,
        restoreError,
        signIn,
        signOut,
        session,
        getActiveSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return context;
}
