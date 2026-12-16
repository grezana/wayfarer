import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';

export interface WalletLockConfig {
  enabled: boolean;
  useBiometric: boolean;
  pinHash?: string;
  credentialId?: string;
  updatedAt: number;
}

const WALLET_LOCK_KEY = 'tripmate_wallet_lock_v1';

const DEFAULT_WALLET_LOCK_CONFIG: WalletLockConfig = {
  enabled: false,
  useBiometric: false,
  updatedAt: 0,
};

function sanitizeConfig(raw: unknown): WalletLockConfig {
  if (!raw || typeof raw !== 'object') return DEFAULT_WALLET_LOCK_CONFIG;
  const obj = raw as Partial<WalletLockConfig>;
  return {
    enabled: Boolean(obj.enabled && obj.pinHash),
    useBiometric: Boolean(obj.useBiometric && obj.credentialId),
    pinHash: typeof obj.pinHash === 'string' && obj.pinHash ? obj.pinHash : undefined,
    credentialId:
      typeof obj.credentialId === 'string' && obj.credentialId ? obj.credentialId : undefined,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : 0,
  };
}

export function readLocalWalletLockConfig(): WalletLockConfig {
  if (typeof window === 'undefined') return DEFAULT_WALLET_LOCK_CONFIG;
  try {
    const raw = window.localStorage.getItem(WALLET_LOCK_KEY);
    if (!raw) return DEFAULT_WALLET_LOCK_CONFIG;
    return sanitizeConfig(JSON.parse(raw));
  } catch {
    return DEFAULT_WALLET_LOCK_CONFIG;
  }
}

export async function writeWalletLockConfig(config: WalletLockConfig): Promise<void> {
  const clean = sanitizeConfig({ ...config, updatedAt: Date.now() });
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(WALLET_LOCK_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota errors
    }
  }
  try {
    await db.appSettings.put({
      key: WALLET_LOCK_KEY,
      value: clean,
      updatedAt: clean.updatedAt,
    });
  } catch {
    // Local mirror still saved
  }
}

export function useWalletLockConfig(): WalletLockConfig {
  const record = useLiveQuery(() => db.appSettings.get(WALLET_LOCK_KEY), []);
  if (record?.value) {
    return sanitizeConfig(record.value);
  }
  return readLocalWalletLockConfig();
}

export async function hashWalletPin(pin: string): Promise<string> {
  const normalized = pin.trim();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`tripmate-wallet:${normalized}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for restricted non-HTTPS contexts
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv:${(hash >>> 0).toString(16)}`;
}

function bufferToBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8Array(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const buf = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function isPlatformBiometricAvailable(): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !window.isSecureContext ||
    typeof window.PublicKeyCredential === 'undefined' ||
    !navigator.credentials
  ) {
    return false;
  }
  try {
    if (
      typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ===
      'function'
    ) {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return false;
  } catch {
    return false;
  }
}

export async function enrollBiometricPasskey(
  rpName = 'Tripmate'
): Promise<string | null> {
  const available = await isPlatformBiometricAvailable();
  if (!available) return null;

  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    crypto.getRandomValues(userId);

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: rpName },
        user: {
          id: userId,
          name: 'tripmate-owner',
          displayName: rpName,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 45_000,
      },
    })) as PublicKeyCredential | null;

    if (!credential?.rawId) return null;
    return bufferToBase64Url(credential.rawId);
  } catch {
    return null;
  }
}

export async function verifyBiometricPasskey(
  credentialId: string
): Promise<boolean> {
  const available = await isPlatformBiometricAvailable();
  if (!available || !credentialId) return false;

  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            type: 'public-key',
            id: base64UrlToUint8Array(credentialId),
          },
        ],
        userVerification: 'required',
        timeout: 45_000,
      },
    });
    return Boolean(assertion);
  } catch {
    return false;
  }
}
