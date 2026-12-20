import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './native.css'; // native-feel foundation & input rules (Part 4)
import { SplashScreen } from '@capacitor/splash-screen';
import {
  initContextMenuGuard,
  initInstallPrompt,
  isCapacitorNative,
  markPlatform,
  requestPersistentStorage,
  watchKeyboard,
} from './native/native';
import App from './App';

markPlatform();
initInstallPrompt();
watchKeyboard();
initContextMenuGuard(); // D6: block context menus on UI chrome only
void requestPersistentStorage(); // D7: keep IndexedDB trip data from eviction

// Tier 1 Google Maps Platform quota & auth failure listeners
(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};
const origError = console.error;
console.error = (...args: unknown[]) => {
  origError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

if (
  (import.meta.env.DEV || isCapacitorNative()) &&
  typeof navigator !== 'undefined' &&
  'serviceWorker' in navigator
) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const registration of registrations) {
        void registration.unregister();
      }
    })
    .catch(() => {});
}

if (isCapacitorNative()) {
  void SplashScreen.hide().catch(() => {});
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);