import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.tripmate.android',
  appName: 'Tripmate',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: [
      'maps.googleapis.com',
      'maps.gstatic.com',
      '*.googleapis.com',
      '*.gstatic.com',
      '*.firebaseapp.com',
      '*.firebaseio.com',
      'accounts.google.com',
    ],
  },
};

export default config;
