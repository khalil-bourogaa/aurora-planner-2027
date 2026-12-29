import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aurora.planner2027',
  appName: 'Aurora 2027',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#070d14',
    allowMixedContent: false,
  },
};

export default config;
