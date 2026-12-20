import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import defaultConfig from '../../firebase-applet-config.json';

interface FirebaseConfigFields {
  projectId?: string;
  appId?: string;
  apiKey?: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
}

const fallbackConfig = defaultConfig as FirebaseConfigFields;

const runtimeConfig =
  typeof window !== 'undefined' ? window.__WAYFARER_FIREBASE_CONFIG__ : undefined;

const pickValue = (
  runtimeVal: string | undefined,
  configVal: string | undefined,
  envVal: string | undefined,
  ignoreEnvDefaultPlaceholder = false
): string => {
  const cleanEnv =
    ignoreEnvDefaultPlaceholder && envVal?.trim() === '(default)' ? '' : envVal;
  return (runtimeVal || configVal || cleanEnv || '').trim();
};

const projectId = pickValue(
  runtimeConfig?.projectId,
  fallbackConfig.projectId,
  import.meta.env.VITE_FIREBASE_PROJECT_ID
);
const appId = pickValue(
  runtimeConfig?.appId,
  fallbackConfig.appId,
  import.meta.env.VITE_FIREBASE_APP_ID
);
const apiKey = pickValue(
  runtimeConfig?.apiKey,
  fallbackConfig.apiKey,
  import.meta.env.VITE_FIREBASE_API_KEY
);
const authDomain = pickValue(
  runtimeConfig?.authDomain,
  fallbackConfig.authDomain,
  import.meta.env.VITE_FIREBASE_AUTH_DOMAIN
);
const storageBucket = pickValue(
  runtimeConfig?.storageBucket,
  fallbackConfig.storageBucket,
  import.meta.env.VITE_FIREBASE_STORAGE_BUCKET
);
const messagingSenderId = pickValue(
  runtimeConfig?.messagingSenderId,
  fallbackConfig.messagingSenderId,
  import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID
);
const measurementId = pickValue(
  runtimeConfig?.measurementId,
  fallbackConfig.measurementId,
  import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  true
);

const firebaseConfig: Record<string, string> = {
  projectId,
  appId,
  apiKey,
  authDomain,
};

if (storageBucket) firebaseConfig.storageBucket = storageBucket;
if (messagingSenderId) firebaseConfig.messagingSenderId = messagingSenderId;
if (measurementId) firebaseConfig.measurementId = measurementId;

const firestoreDatabaseId = pickValue(
  runtimeConfig?.firestoreDatabaseId,
  fallbackConfig.firestoreDatabaseId,
  import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID,
  true
);

const app = initializeApp(firebaseConfig);

function createFirestoreInstance() {
  const dbId =
    firestoreDatabaseId && firestoreDatabaseId !== '(default)'
      ? firestoreDatabaseId
      : undefined;
  const transportOptions =
    typeof window !== 'undefined'
      ? {
          experimentalForceLongPolling: true,
          experimentalLongPollingOptions: { timeoutSeconds: 25 },
        }
      : {};
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
        ...transportOptions,
      },
      dbId
    );
  } catch {
    try {
      return initializeFirestore(
        app,
        {
          localCache: persistentLocalCache(),
          ...transportOptions,
        },
        dbId
      );
    } catch {
      return dbId ? getFirestore(app, dbId) : getFirestore(app);
    }
  }
}

export const firestoreDb = createFirestoreInstance();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

async function testConnection() {
  if (!apiKey || !projectId || !appId) {
    console.error('Please check your Firebase configuration.');
    return;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }

  const checkOnce = async () => {
    await getDocFromServer(doc(firestoreDb, 'test', 'connection'));
  };

  try {
    await checkOnce();
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return;
      }
      try {
        await checkOnce();
      } catch (retryError) {
        if (
          retryError instanceof Error &&
          retryError.message.includes('the client is offline')
        ) {
          console.error('Please check your Firebase configuration.');
        }
      }
    }
  }
}

void testConnection();

