import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.bad',
  appName: 'bad-app',
  webDir: 'dist',
  android: {
    captureInput: true
  }
};

export default config;
