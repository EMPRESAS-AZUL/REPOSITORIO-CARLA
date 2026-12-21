import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { currentUser, signOut as doSignOut, type User } from './auth';

type Ctx = {
  user: User | null;
  setUser: (u: User | null) => void;
  signOut: () => void;
};

const SessionContext = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => currentUser());
  const signOut = useCallback(() => {
    doSignOut();
    setUser(null);
  }, []);
  const value = useMemo(() => ({ user, setUser, signOut }), [user, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession fora do SessionProvider');
  return ctx;
}
