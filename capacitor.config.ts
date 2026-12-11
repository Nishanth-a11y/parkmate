import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.parkmate.app',
  appName: 'ParkMate',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
