import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth } from './firebase';
import { db } from '../lib/firebase';

type AccessState = { user: User | null; role: 'admin' | 'client' | 'employee' | null; loading: boolean; error: string | null };
const AccessContext = createContext<(AccessState & { login: (email: string, password: string) => Promise<void>; logout: () => Promise<void> }) | null>(null);

export function AccessProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AccessState>({ user: null, role: null, loading: true, error: null });
  useEffect(() => {
    if (!auth || !db) { setState({ user: null, role: null, loading: false, error: 'Platform authentication is not configured. Add Firebase settings to the V4 environment.' }); return; }
    let roleUnsubscribers: (() => void)[] = [];
    const authUnsubscribe = onAuthStateChanged(auth, user => {
      roleUnsubscribers.forEach(unsubscribe => unsubscribe());
      roleUnsubscribers = [];
      if (!user) { setState({ user: null, role: null, loading: false, error: null }); return; }
      const roles = { admin: false, client: false, employee: false };
      const received = new Set<string>();
      const update = (key: keyof typeof roles, enabled: boolean) => {
        roles[key] = enabled;
        received.add(key);
        const role = roles.admin ? 'admin' : roles.client ? 'client' : roles.employee ? 'employee' : null;
        setState({ user, role, loading: received.size < 3, error: null });
      };
      const fail = () => setState({ user, role: null, loading: false, error: 'Could not verify account permissions. Please try again.' });
      roleUnsubscribers = [
        onSnapshot(doc(db, 'admins', user.uid), snapshot => update('admin', snapshot.exists()), fail),
        onSnapshot(doc(db, 'clients', user.uid), snapshot => update('client', snapshot.exists() && (!snapshot.data().status || snapshot.data().status === 'active')), fail),
        onSnapshot(doc(db, 'employeeAccounts', user.uid), snapshot => update('employee', snapshot.exists() && snapshot.data().status === 'active'), fail),
      ];
    });
    return () => { authUnsubscribe(); roleUnsubscribers.forEach(unsubscribe => unsubscribe()); };
  }, []);
  const value = useMemo(() => ({ ...state,
    login: async (email: string, password: string) => { if (!auth) throw new Error('Firebase Authentication is not configured.'); await signInWithEmailAndPassword(auth, email.trim(), password); },
    logout: async () => { if (auth) await signOut(auth); },
  }), [state]);
  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}
export function useAccess() { const value = useContext(AccessContext); if (!value) throw new Error('useAccess must be used within AccessProvider'); return value; }
