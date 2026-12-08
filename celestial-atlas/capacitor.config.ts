import type { CapacitorConfig } from '@capacitor/cli';

/** The app loads the live site, so web deploys reach it without a Play release (as in Sisma).
 *  www/ holds only the offline page, shown when the site cannot load. */
const config: CapacitorConfig = {
  appId: 'com.celestialatlas.app',
  appName: 'Celestial Atlas',
  webDir: 'www',
  server: {
    url: 'https://www.celestialatlas.app/m/today',
    allowNavigation: ['www.celestialatlas.app', 'celestialatlas.app'],
    errorPath: 'offline.html',
  },
  backgroundColor: '#0a1128',
  android: {
    backgroundColor: '#0a1128',
    // Release builds must not be debuggable through Chrome DevTools.
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      // The web layer hides the static native splash once React has rendered,
      // then shows the animated splash for about 1.5 s. The offline page cannot
      // call plugins, so the splash also hides itself after 10 s.
      launchAutoHide: true,
      launchShowDuration: 10000,
      launchFadeOutDuration: 0,
      backgroundColor: '#0a1128',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
    },
    // Capacitor 8 draws edge to edge and passes the system bar insets to CSS
    // (env(safe-area-inset-*)), which the top bar, tab bar and dialogs use.
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
      style: 'DARK',
    },
    StatusBar: {
      style: 'DARK',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_atlas',
      iconColor: '#c9a35a',
    },
  },
};

export default config;
