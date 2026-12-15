import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.saherislam.app',
  appName: 'SaherIslam',
  webDir: 'dist',
  backgroundColor: '#0b1f17',
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon',
      iconColor: '#0f6b46',
    },
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['google.com', 'apple.com', 'phone', 'password'],
    },
  },
  ios: { contentInset: 'always' },
}

export default config
