import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rjshopping.app',
  appName: 'RJ Shopping',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
