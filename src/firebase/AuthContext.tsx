import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { waitForPendingWrites } from 'firebase/firestore';
import { isCapacitorNative } from '../native/native';
import { auth, firestoreDb, googleProvider } from './config';
import { removeUserDeviceToken } from './deviceTokens';
import {
  shareLocalTripToCloud,
  syncSharedTripsCollectionToCache,
  upsertUserProfile,
} from './syncService';
import { clearAllPendingOps, setOnlineStatus } from './syncStatusStore';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  syncing: boolean;
  authError: string | null;
  isOnline: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  shareTrip: (localTripId: number) => Promise<string | null>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractFriendlyError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : fallback;
  try {
    const parsed = JSON.parse(raw) as { error?: string; operationType?: string };
    if (parsed?.error) {
      return parsed.operationType
        ? `Cloud sync (${parsed.operationType}): ${parsed.error}`
        : parsed.error;
    }
  } catch {
    // plain string message
  }
  return raw || fallback;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    setOnlineStatus(typeof navigator !== 'undefined' ? navigator.onLine : true);
    const goOnline = () => {
      setIsOnline(true);
      setOnlineStatus(true);
    };
    const goOffline = () => {
      setIsOnline(false);
      setOnlineStatus(false);
    };
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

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
      } else {
        clearAllPendingOps();
      }
    });

    return () => unsubscribe();
  }, []);

  // Keep shared collaborative trips synced into IndexedDB cache while signed in
  useEffect(() => {
    if (!authReady || !user) return;
    const unsubscribe = syncSharedTripsCollectionToCache(user.uid, (err) => {
      setAuthError(extractFriendlyError(err, 'Unable to sync shared trips.'));
    });
    return () => unsubscribe();
  }, [authReady, user]);

  // Clear persisted offline queue flags once Firestore flushes persistent pending writes online
  useEffect(() => {
    if (!authReady || !user || !isOnline) return;
    let cancelled = false;
    void waitForPendingWrites(firestoreDb)
      .then(() => {
        if (cancelled) return;
        if (typeof navigator !== 'undefined' && !navigator.onLine) return;
        clearAllPendingOps();
      })
      .catch(() => {
        // Keep queued indicator if connection drops before flush completes
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, isOnline]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      if (isCapacitorNative()) {
        let result;
        try {
          result = await FirebaseAuthentication.signInWithGoogle();
        } catch (nativeErr) {
          const nativeMsg = nativeErr instanceof Error ? nativeErr.message : String(nativeErr);
          if (/\[16\]|reauth/i.test(nativeMsg)) {
            result = await FirebaseAuthentication.signInWithGoogle({
              useCredentialManager: false,
            });
          } else {
            throw nativeErr;
          }
        }
        const idToken = result.credential?.idToken;
        if (!idToken) {
          throw new Error('Google sign-in did not return an ID token.');
        }
        const credential = GoogleAuthProvider.credential(idToken);
        const cred = await signInWithCredential(auth, credential);
        return cred.user;
      }

      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err) {
      const code = (err as { code?: string }).code;
      const message = err instanceof Error ? err.message : '';
      if (code === 'auth/unauthorized-domain') {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not authorized in Firebase Auth. Add it under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (/\[16\]|reauth/i.test(message) || /\b10\b/.test(message)) {
        setAuthError(
          `Google Sign-In failed on this Android build (${message}). Verify that com.tripmate.app has this build's SHA-1 & SHA-256 added in Firebase Console, re-download google-services.json into android/app/, and rebuild.`
        );
      } else if (
        code !== 'auth/popup-closed-by-user' &&
        code !== 'auth/cancelled-popup-request' &&
        !/cancel|abort/i.test(message)
      ) {
        setAuthError(message || 'Unable to sign in with Google.');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    clearAllPendingOps();
    const activeUid = user?.uid ?? auth.currentUser?.uid;
    if (isCapacitorNative()) {
      if (activeUid) {
        await removeUserDeviceToken(activeUid).catch(() => {});
      }
      await FirebaseAuthentication.signOut().catch(() => {});
    }
    await signOut(auth);
  }, [user?.uid]);

  const shareTrip = useCallback(
    async (localTripId: number): Promise<string | null> => {
      const activeUser = user ?? auth.currentUser;
      if (!activeUser) return null;
      setSyncing(true);
      setAuthError(null);
      try {
        return await shareLocalTripToCloud(localTripId, activeUser);
      } catch (err) {
        setAuthError(extractFriendlyError(err, 'Failed to share trip to cloud.'));
        return null;
      } finally {
        setSyncing(false);
      }
    },
    [user]
  );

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
        isOnline,
        signInWithGoogle,
        signOutUser,
        shareTrip,
        clearAuthError,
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
