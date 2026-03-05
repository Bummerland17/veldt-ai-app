import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ai.veldt.app',
  appName: 'Veldt AI',
  webDir: 'dist',
  // NOTE: iOS intentionally omitted until Apple Developer account is obtained.
  // When ready: npx cap add ios && npx cap sync ios — zero restructuring needed.
  android: {
    buildOptions: {
      releaseType: 'APK', // use AAB for Play Store submission
    },
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#0f1a0e',
      androidSplashResourceName: 'splash',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0f1a0e',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_veldt',
      iconColor: '#c9a84c',
      sound: 'default',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
