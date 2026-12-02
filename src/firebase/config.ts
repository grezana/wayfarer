import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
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
  envVal: string | undefined,
  fallbackVal: string | undefined
): string => {
  return (runtimeVal || envVal || fallbackVal || '').trim();
};

const firebaseConfig = {
  projectId: pickValue(
    runtimeConfig?.projectId,
    import.meta.env.VITE_FIREBASE_PROJECT_ID,
    fallbackConfig.projectId
  ),
  appId: pickValue(
    runtimeConfig?.appId,
    import.meta.env.VITE_FIREBASE_APP_ID,
    fallbackConfig.appId
  ),
  apiKey: pickValue(
    runtimeConfig?.apiKey,
    import.meta.env.VITE_FIREBASE_API_KEY,
    fallbackConfig.apiKey
  ),
  authDomain: pickValue(
    runtimeConfig?.authDomain,
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    fallbackConfig.authDomain
  ),
  storageBucket: pickValue(
    runtimeConfig?.storageBucket,
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    fallbackConfig.storageBucket
  ),
  messagingSenderId: pickValue(
    runtimeConfig?.messagingSenderId,
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    fallbackConfig.messagingSenderId
  ),
  measurementId: pickValue(
    runtimeConfig?.measurementId,
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
    fallbackConfig.measurementId
  ),
};

const firestoreDatabaseId = pickValue(
  runtimeConfig?.firestoreDatabaseId,
  import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID,
  fallbackConfig.firestoreDatabaseId
);

const app = initializeApp(firebaseConfig);

export const firestoreDb =
  firestoreDatabaseId && firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firestoreDatabaseId)
    : getFirestore(app);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

async function testConnection() {
  try {
    await getDocFromServer(doc(firestoreDb, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
