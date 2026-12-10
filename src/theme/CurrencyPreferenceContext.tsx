import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FALLBACK_DEFAULT_CURRENCY,
  getStoredDefaultCurrency,
  normalizeStoredCurrency,
  readStoredDefaultCurrencySync,
  saveStoredDefaultCurrency,
} from '../db/settingsStorage';
import { useAuth } from '../firebase/AuthContext';
import {
  fetchUserDefaultCurrencyCloud,
  syncUserDefaultCurrencyCloud,
} from '../firebase/syncService';

interface CurrencyPreferenceContextValue {
  defaultCurrency: string;
  setDefaultCurrency: (nextCurrency: string) => Promise<void>;
}

const CurrencyPreferenceContext =
  createContext<CurrencyPreferenceContextValue | null>(null);

export const CurrencyPreferenceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, authReady } = useAuth();
  const [defaultCurrency, setDefaultCurrencyState] = useState<string>(() =>
    readStoredDefaultCurrencySync()
  );
  const localSelectionTimestampRef = useRef<number>(0);

  // Hydrate from Dexie on mount if localStorage was empty or out of sync
  useEffect(() => {
    let cancelled = false;
    void getStoredDefaultCurrency().then((stored) => {
      if (!cancelled && localSelectionTimestampRef.current === 0) {
        setDefaultCurrencyState(stored);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync with signed-in user's Firestore profile when auth resolves
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;

    void (async () => {
      try {
        const cloudCurrency = await fetchUserDefaultCurrencyCloud(user.uid);
        if (cancelled) return;
        const normalizedCloud = normalizeStoredCurrency(cloudCurrency);
        if (normalizedCloud && localSelectionTimestampRef.current === 0) {
          await saveStoredDefaultCurrency(normalizedCloud);
          if (!cancelled) {
            setDefaultCurrencyState(normalizedCloud);
          }
        } else if (!normalizedCloud) {
          const currentLocal = readStoredDefaultCurrencySync();
          if (currentLocal && currentLocal !== FALLBACK_DEFAULT_CURRENCY) {
            await syncUserDefaultCurrencyCloud(user.uid, currentLocal);
          }
        }
      } catch (err) {
        console.error('Failed to sync default currency preference:', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const setDefaultCurrency = useCallback(
    async (nextCurrency: string) => {
      const normalized =
        normalizeStoredCurrency(nextCurrency) ?? FALLBACK_DEFAULT_CURRENCY;
      localSelectionTimestampRef.current = Date.now();
      setDefaultCurrencyState(normalized);
      await saveStoredDefaultCurrency(normalized);
      if (user) {
        try {
          await syncUserDefaultCurrencyCloud(user.uid, normalized);
        } catch (err) {
          console.error('Failed to save default currency to profile:', err);
        }
      }
    },
    [user]
  );

  const value = useMemo<CurrencyPreferenceContextValue>(
    () => ({
      defaultCurrency,
      setDefaultCurrency,
    }),
    [defaultCurrency, setDefaultCurrency]
  );

  return (
    <CurrencyPreferenceContext.Provider value={value}>
      {children}
    </CurrencyPreferenceContext.Provider>
  );
};

export function useCurrencyPreference(): CurrencyPreferenceContextValue {
  const ctx = useContext(CurrencyPreferenceContext);
  if (!ctx) {
    throw new Error(
      'useCurrencyPreference must be used inside CurrencyPreferenceProvider'
    );
  }
  return ctx;
}
