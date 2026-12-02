import React, { createContext, useContext, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';

function readNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  if (!trimmed || trimmed === '(default)') return undefined;
  return trimmed;
}

export function getGoogleMapsApiKey(): string {
  const runtimeKey =
    typeof window !== 'undefined'
      ? readNonEmptyString(window.__WAYFARER_MAPS_API_KEY__)
      : undefined;

  const envKey = readNonEmptyString(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);

  return runtimeKey || envKey || '';
}

interface MapsStatusValue {
  isConfigured: boolean;
  isChecking: boolean;
}

const MapsStatusContext = createContext<MapsStatusValue>({
  isConfigured: false,
  isChecking: false,
});

export function useGoogleMapsStatus(): MapsStatusValue {
  return useContext(MapsStatusContext);
}

export function useIsGoogleMapsConfigured(): boolean {
  return useContext(MapsStatusContext).isConfigured;
}

export function notifyGoogleMapsQuotaExceeded(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

export function isQuotaError(error: unknown): boolean {
  const text =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : JSON.stringify(error ?? '');
  const lower = text.toLowerCase();
  return (
    lower.includes('over_query_limit') ||
    lower.includes('overquotamaperror') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('429')
  );
}

export const GoogleMapsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [apiKey, setApiKey] = useState<string>(() => getGoogleMapsApiKey());
  const [isChecking, setIsChecking] = useState<boolean>(() => !getGoogleMapsApiKey());

  useEffect(() => {
    if (apiKey) {
      setIsChecking(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/runtime-config.json', { cache: 'no-store' });
        if (!res.ok) return;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;
        const data = (await res.json()) as { mapsApiKey?: unknown };
        const runtimeKey = readNonEmptyString(data?.mapsApiKey);
        if (!cancelled && runtimeKey) {
          if (typeof window !== 'undefined') {
            window.__WAYFARER_MAPS_API_KEY__ = runtimeKey;
          }
          setApiKey(runtimeKey);
        }
      } catch {
        // Offline or running Vite dev server without runtime-config endpoint
      } finally {
        if (!cancelled) {
          setIsChecking(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  if (!apiKey) {
    return (
      <MapsStatusContext.Provider value={{ isConfigured: false, isChecking }}>
        {children}
      </MapsStatusContext.Provider>
    );
  }

  return (
    <MapsStatusContext.Provider value={{ isConfigured: true, isChecking: false }}>
      <APIProvider
        apiKey={apiKey}
        language="en"
        libraries={['marker', 'places']}
        onError={(err) => {
          if (isQuotaError(err)) {
            notifyGoogleMapsQuotaExceeded();
          }
        }}
      >
        {children}
      </APIProvider>
    </MapsStatusContext.Provider>
  );
};
