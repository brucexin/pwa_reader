import { LitElement, html, css } from '../node_modules/lit';
// import { ThemeSelector } from './theme-selector';

export class PwaReaderSidebar extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      box-sizing: border-box;
      background: var(--spectrum-global-color-gray-100, #f4f4f4);
      border-right: 1px solid #e0e0e0;
    }
    .top {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1.5rem 1rem 1rem 1rem;
      gap: 1.5rem;
      border-bottom: 1px solid #e0e0e0;
    }
    .logo {
      width: 64px;
      height: 64px;
      object-fit: contain;
      margin-bottom: 0.5rem;
    }
    .selectors {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;
      align-items: center;
    }
  `;

  render() {
    return html`
      <div class="top">
        <img class="logo" src="/assets/vite.svg" alt="Logo" />
        <div class="selectors">
          <theme-selector></theme-selector>
          <lang-selector></lang-selector>
        </div>
      </div>
      <slot></slot>
    `;
  }
}

customElements.define('pwa-reader-sidebar', PwaReaderSidebar);
