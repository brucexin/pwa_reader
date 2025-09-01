// import * as enLocales from './locales/en.js';
// import * as zhLocales from './locales/zh.js';
// import * as frLocales from './locales/fr.js';

// export const locales = {
//   en: enLocales.templates,
//   zh: zhLocales.templates,
//   fr: frLocales.templates,
// };

// import('/scripts/HybridWebView.js')
//         .then(() => import('./src/app.js'))
//         .catch(() => {
//           console.warn('HybridWebView not found, running in web mode');
//           import('./src/file-input.js').then(() => import('./src/app.js'));
//         });

import('./app.js')
  .then(async () => {
    console.log('App module loaded successfully');
    console.log('UserAgent:', navigator.userAgent);
    const hook = '/scripts/webview-hook.js';
    await isWebView() && import(hook, {type: 'module'})
      .then(() => {
        console.log('WebView hook loaded successfully');
      })
      .catch((error) => {
        console.error('Error loading WebView hook:', error);
      });
  })
  .catch((error) => {
    console.error('Error loading app module:', error);
  });

async function isWebView() {
  const flagsURL = '/scripts/webview-flags.json';
  const response = await fetch(flagsURL, {cache: 'no-cache'});
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const flags = await response.json();
  console.log('WebView flags:', flags);
  return flags.isWebView;
}
