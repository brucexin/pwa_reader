import { msg, updateWhenLocaleChanges } from '../node_modules/@lit/localize';
import { LitElement, html, css } from '../node_modules/lit';
import {LocalizeElement} from './localize-element';

export class LangSelector extends LocalizeElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      margin-inline-start: calc(var(--swc-scale-factor) * 32px);
    }
    sp-picker {
      width: calc(7rem + 2px);
    }
  `;

  constructor() {
    super();
    // updateWhenLocaleChanges(this);
  }

  render() {
    const languages = window.getSupportLanguages();
    const currentLang = window.getLang();
    console.log('LangSelector render', languages, currentLang);
    console.log('LangSelector msg', msg('zh', { 'id': `lang-${currentLang}` }));
    return html`
      <div class="lang-selector">
        <sp-field-label for="lang-picker">${msg('Language', { 'id': 'lang-label' })}</sp-field-label>
        <sp-picker id="lang-picker" label="Language" value="${currentLang}" quiet @change="${this._onLangChange}">
          ${languages.map(lang => html`
            <sp-menu-item value="${lang.name}">${msg(lang.desc, { 'id': `lang-${lang.name}` })}</sp-menu-item>
          `)}
        </sp-picker>
      </div>
    `;
  }

  _onLangChange(event) {
    const newLang = event.target.value;
    window.setLang(newLang);
  }
}

customElements.define('lang-selector', LangSelector);