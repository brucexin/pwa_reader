import {msg, configureLocalization} from '../node_modules/@lit/localize';

export const sourceLocale = 'en';
export const targetLocales = ['zh', 'fr'];

export const {getLocale, setLocale, waitLocale, addTranslations} = configureLocalization({
  sourceLocale,
  targetLocales,
  loadLocale: async (locale) => {
    const mod = await import(`./locales/${locale}.js`);
    return mod;
  },
});


// window.addEventListener('lit-localize-status', (event) => {
//   console.log('[lit-localize] Locale status event:', event);
//   if (event.detail.status === 'loading') {
//     console.log(`Loading new locale: ${event.detail.loadingLocale}`);
    
//   } else if (event.detail.status === 'ready') {
//     console.log(`Loaded new locale: ${event.detail.readyLocale}`);
    
//   } else if (event.detail.status === 'error') {
//     console.error(
//       `Error loading locale ${event.detail.errorLocale}: ` +
//         event.detail.errorMessage
//     );
//     // spinner.setAttribute('hidden', '');
//   }
// });
