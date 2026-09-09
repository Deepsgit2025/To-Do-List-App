import { Platform } from 'react-native';
import { registerRootComponent } from 'expo';
import type * as NotifeeNS from '@notifee/react-native';

import App from './App';

if (Platform.OS === 'android') {
  // Lazy-require: notifee's native module throws if evaluated outside a
  // native runtime, so it must never be statically imported at module scope.
  // Required by notifee so trigger/full-screen alarm notifications keep
  // working when the app is backgrounded or killed.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { default: notifee } = require('@notifee/react-native') as typeof NotifeeNS;
  notifee.onBackgroundEvent(async () => {});
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
