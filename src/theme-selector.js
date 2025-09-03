// import '../node_modules/@spectrum-web-components/theme/sp-theme.js';
// import '../node_modules/@spectrum-web-components/theme/src/themes.js';

import { msg } from '../node_modules/@lit/localize';
import { LitElement, html, css } from '../node_modules/lit';
import { LocalizeElement } from './localize-element';

export class ThemeSelector extends LocalizeElement  {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      margin-inline-start: calc(var(--swc-scale-factor) * 32px);
    }
    sp-picker {
      width:  calc(4rem + 2px);
    } 
  `;

  render() {
    return html`
    <div class="theme-selector">
      <sp-field-label for="theme-picker">${msg('Theme', {'id': 'theme-label'})}</sp-field-label>
      <sp-picker id="theme-picker" label="Theme" quiet value="light">
        <sp-menu-item value="light">${msg('Light', {'id': 'light-theme'})}</sp-menu-item>
        <sp-menu-item value="dark">${msg('Dark', {'id': 'dark-theme'})}</sp-menu-item>
      </sp-picker>
    </div>
    `;
  }

  // _onThemeChange(event) {
  //   console.log("_onThemeChange", event.target);
  //   const theme = event.target.value;
  //   setTheme(theme);
  // }
}

customElements.define('theme-selector', ThemeSelector);


