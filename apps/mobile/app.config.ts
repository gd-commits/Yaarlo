import type { ExpoConfig } from 'expo/config';

const OBSIDIAN = '#0C0D0B';

/**
 * Store and security settings from CLAUDE.md ("Store compliance") live here.
 * android/ and ios/ are generated from this file (Expo CNG) — never edit them by hand.
 */
const config: ExpoConfig = {
  name: 'Yaarlo',
  slug: 'yaarlo',
  scheme: 'yaarlo',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: OBSIDIAN,
  android: {
    // Permanent once published on Google Play. Reverse of the yaarlo.app domain.
    package: 'app.yaarlo',
    // No cloud/ADB backups of app data: keys and caches must never leave the device this way.
    allowBackup: false,
    // No permissions until a feature needs one (location is added in Phase 4, foreground only).
    permissions: [],
    blockedPermissions: [
      'android.permission.READ_CONTACTS',
      'android.permission.READ_PHONE_STATE',
      'android.permission.READ_PHONE_NUMBERS',
      'android.permission.ACCESS_BACKGROUND_LOCATION',
      'android.permission.RECORD_AUDIO',
    ],
    adaptiveIcon: {
      backgroundColor: OBSIDIAN,
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: true,
  },
  ios: {
    // iOS ships after Android (Phase 9); reserved now so the identifier stays consistent.
    bundleIdentifier: 'app.yaarlo',
    icon: './assets/expo.icon',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: OBSIDIAN,
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
    [
      'expo-build-properties',
      {
        android: {
          targetSdkVersion: 36,
          usesCleartextTraffic: false,
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
