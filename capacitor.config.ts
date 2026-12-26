import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tripmate.app',
  appName: 'Tripmate',
  webDir: 'dist',
  server: {
    url: 'https://tripmate.fly.dev',
    androidScheme: 'https',
    cleartext: false,
    // Keep external auth/maps/web links working properly while loading from live URL
    allowNavigation: ['tripmate.fly.dev'],
  },
  plugins: {
    FirebaseAuthentication: {
      // Delegate auth session to the Firebase JS SDK via signInWithCredential
      skipNativeAuth: true,
      providers: ['google.com'],
    },
    SplashScreen: {
      launchShowDuration: 300,
      backgroundColor: '#000000',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
