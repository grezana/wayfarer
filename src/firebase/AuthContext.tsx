import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './config';
import {
  getUnmigratedLocalTripCount,
  migrateLocalDexieToCloud,
  upsertUserProfile,
} from './syncService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  syncing: boolean;
  authError: string | null;
  unmigratedLocalCount: number;
  migrationPromptOpen: boolean;
  isOnline: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  migrateLocalTrips: () => Promise<number>;
  dismissMigrationPrompt: () => void;
  clearAuthError: () => void;
  refreshMigrationCount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [unmigratedLocalCount, setUnmigratedLocalCount] = useState(0);
  const [migrationPromptOpen, setMigrationPromptOpen] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const refreshMigrationCount = useCallback(async () => {
    if (!user) {
      setUnmigratedLocalCount(0);
      return;
    }
    const count = await getUnmigratedLocalTripCount(user.uid);
    setUnmigratedLocalCount(count);
  }, [user]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        try {
          await upsertUserProfile(nextUser);
        } catch (err) {
          console.error('Failed to sync user profile:', err);
        }

        const pendingCount = await getUnmigratedLocalTripCount(nextUser.uid);
        setUnmigratedLocalCount(pendingCount);
        if (pendingCount > 0) {
          setMigrationPromptOpen(true);
        }
      } else {
        setUnmigratedLocalCount(0);
        setMigrationPromptOpen(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not authorized in Firebase Auth. Add it under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (
        code !== 'auth/popup-closed-by-user' &&
        code !== 'auth/cancelled-popup-request'
      ) {
        setAuthError((err as Error).message || 'Unable to sign in with Google.');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const migrateLocalTrips = useCallback(async (): Promise<number> => {
    if (!user) return 0;
    setSyncing(true);
    setAuthError(null);
    try {
      const count = await migrateLocalDexieToCloud(user.uid, true);
      setUnmigratedLocalCount(0);
      setMigrationPromptOpen(false);
      return count;
    } catch (err) {
      const raw = (err as Error).message || 'Failed to upload local trips to cloud.';
      let friendly = raw;
      try {
        const parsed = JSON.parse(raw) as { error?: string; operationType?: string };
        if (parsed?.error) {
          friendly = parsed.operationType
            ? `Cloud sync (${parsed.operationType}): ${parsed.error}`
            : parsed.error;
        }
      } catch {
        // plain string message
      }
      setAuthError(friendly);
      return 0;
    } finally {
      setSyncing(false);
    }
  }, [user]);

  const dismissMigrationPrompt = useCallback(() => {
    setMigrationPromptOpen(false);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        signingIn,
        syncing,
        authError,
        unmigratedLocalCount,
        migrationPromptOpen,
        isOnline,
        signInWithGoogle,
        signOutUser,
        migrateLocalTrips,
        dismissMigrationPrompt,
        clearAuthError,
        refreshMigrationCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
