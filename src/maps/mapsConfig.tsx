import React, { createContext, useContext } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';

function readNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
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

const MapsConfiguredContext = createContext<boolean>(false);

export function useIsGoogleMapsConfigured(): boolean {
  return useContext(MapsConfiguredContext);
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
  const apiKey = getGoogleMapsApiKey();

  if (!apiKey) {
    return (
      <MapsConfiguredContext.Provider value={false}>
        {children}
      </MapsConfiguredContext.Provider>
    );
  }

  return (
    <MapsConfiguredContext.Provider value={true}>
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
    </MapsConfiguredContext.Provider>
  );
};
