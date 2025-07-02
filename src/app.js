import './my-element.js';
import '@spectrum-web-components/bundle/elements.js';
import '@spectrum-web-components/theme/sp-theme.js';
import '@spectrum-web-components/theme/src/themes.js';

import { LitElement, html, css } from 'lit';
import { configureLocalization, msg, str, updateWhenLocaleChanges } from '@lit/localize';
import {DesktopShell} from './desktop-shell.js';
import {ThemeSelector} from './theme-selector.js';
import {LangSelector} from  './lang-selector.js';
// import {PwaReaderSidebar} from './pwa-reader-sidebar.js'
import {PWAReaderNavBar} from './navibar-element.js';
import {ContentElement} from './content-element.js';


// Service worker registration (placeholder)
// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', () => {
//     navigator.serviceWorker.register('/sw.js');
//   });
// }

// File/folder open (placeholder)
window.openLocalFile = async () => {
  const [fileHandle] = await window.showOpenFilePicker();
  const file = await fileHandle.getFile();
  console.log('Opened file:', file.name);
  window.dispatchEvent(new CustomEvent('pwa-reader-file-opened', {
    bubbles: true,
    composed: true,
    detail: { fileName: file.name, fileHandle }
  }));
};
window.openLocalFolder = async () => {
  const dirHandle = await window.showDirectoryPicker();
  console.log('Opened folder:', dirHandle.name);
  window.dispatchEvent(new CustomEvent('pwa-reader-folder-opened', {
    bubbles: true,
    composed: true,
    detail: { folderName: dirHandle.name, folderHandle:dirHandle }
  }));
};

window.addEventListener('pwa-reader-open-file', () => {
  console.log('Open file event triggered');
  window.openLocalFile();
});

window.addEventListener('pwa-reader-open-folder', () => {
  console.log('Open folder event triggered');
  window.openLocalFolder();
});

// Example usage: document.getElementById('welcome-text').textContent = msg(str`Welcome`);
document.addEventListener('DOMContentLoaded', () => {
  const defaultTheme = getTheme();
  setTheme(defaultTheme);
  // const divApp = document.getElementById('app');
  // if (divApp) {
  //   divApp.innerHTML = `
  //   <sp-theme id="theme" theme="light">
  //     <desktop-shell>
  //       <div slot="header">
  //         <pwa-reader-sidebar></pwa-reader-sidebar>
  //       </div>
  //       <div slot="content">
  //         <h1>${msg(str`Welcome to PWA Reader`)}</h1>
  //         <p>${msg(str`This is a simple PWA reader application.`)}</p>
  //       </div>
  //     </desktop-shell>
  //   </sp-theme>
  //   `;
  // }
});

const defaultLocale = 'en';
const supportLocales = ['en', 'zh', 'fr'];

const { setLocale, getLocale } = configureLocalization({
  sourceLocale: defaultLocale,
  targetLocales: supportLocales,
  // updateCallback: () => {
  //   console.log('updateCallback');
  //   console.log('Render after Locale updated:', this._getLocale());
  // },
  loadLocale: async (locale) => {
    console.log('Loading locale:', locale);
    const mod = await import(`./locales/${locale}.js`);
    console.log('Locale module loaded:', mod);
    if (!mod) {
      console.error(`Locale module for ${locale} not found.`);
      throw new Error(`Locale module for ${locale} not found.`);
    }
    return mod;
  },
});

window.addEventListener('lit-localize-status', (event) => {
  console.log('[lit-localize] Locale status event:', event);
  if (event.detail.status === 'loading') {
    console.log(`Loading new locale: ${event.detail.loadingLocale}`);
    
  } else if (event.detail.status === 'ready') {
    console.log(`Loaded new locale: ${event.detail.readyLocale}`);
    
  } else if (event.detail.status === 'error') {
    console.error(
      `Error loading locale ${event.detail.errorLocale}: ` +
        event.detail.errorMessage
    );
    // spinner.setAttribute('hidden', '');
  }
});

export class App extends LitElement {
  static styles = css`
    :host {
      display: block;
      height: 100vh;
      width: 100%;
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      overflow: hidden;
      font-size: 16px; /* Restore font-size for content */
      line-height: 1.4; /* Restore line-height for content */
    }
    sp-theme {
      width: 100%;
      height: 100%;
      display: block;
      overflow: hidden;
    }
  `;
  static properties = {
    locale: { type: String },
    supportLocales: { type: Array },
  };

  constructor() {
    super();
    updateWhenLocaleChanges(this);
    this.locale = 'en';
    this.supportLocales = [
      {name:'en', desc:'English'},
      {name:'zh', desc:'简体中文'},
      {name:'fr', desc:'Français'},];
    this.theme = 'light';

    this._setLocale = setLocale;
    this._getLocale = getLocale;

    window.getSupportLanguages = () => this.supportLocales;
    window.getLang = () => this.locale;
    window.setLang = (newLang) => this.changeLocale(newLang);
    window.getTheme = () => this.theme;
    window.setTheme = (newTheme) => this.changeTheme(newTheme);
  }

  firstUpdated() {
    console.log('App firstUpdated');
    const theme = getTheme();
    setTheme(theme);
  }

  changeLocale(newLocale) {
    console.log('changeLocale ', newLocale);
    this.locale = newLocale;
    this._setLocale(newLocale);
    console.log('Locale changed to:', this._getLocale());
    // setLocale(newLocale);
  }

  changeTheme(newTheme) {
    console.log('changeTheme ', newTheme);
    // setTheme(newTheme);
    // loadThemeCss(newTheme);
    this.theme = newTheme;
    // const themeElement = this.shadowRoot.querySelector('#theme');
  }

  get welcomeText() {
    return msg(str`Welcome to PWA Reader`);
  }

  get descriptionText() {
    return msg(str`This is a simple PWA reader application.`);
  }

  render() {
    return html`
      <sp-theme id="theme" system="spectrum" color="${this.theme}" scale="medium">
        <desktop-shell>
          <pwa-reader-navbar slot="navbar"></pwa-reader-navbar>
          <theme-selector slot="theme-selector" @theme-changed="${(e) => this.changeTheme(e.detail.theme)}"></theme-selector>
          <lang-selector slot="lang-selector"></lang-selector>
          <pwa-reader-content slot="content"></pwa-reader-content>
        </desktop-shell>
      </sp-theme>
    `;
  }
}

// Define the custom element
customElements.define('app-main', App);