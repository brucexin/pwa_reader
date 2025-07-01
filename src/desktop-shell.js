import { LitElement, html, css } from 'lit';

export class DesktopShell extends LitElement {
  static styles = css`
    :host {
      display: grid;
      grid-template-rows: auto 1fr;
      grid-template-areas:
        'header'
        'content';
      height: 100%;
      width: 100%;
      min-height: 0;
      box-sizing: border-box;
      overflow: hidden;
      padding: 0px;
    }
    .header {
      grid-area: header;
      background: var(--spectrum-gray-75);
      width: 100%;
      min-height: 56px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-direction: row;
      box-sizing: border-box;
      padding: calc(var(--swc-scale-factor) * 28px)
        calc(var(--swc-scale-factor) * 24px);
    }
    .content {
      grid-area: content;
      padding: 0;
      margin: 0;
      box-sizing: border-box;
      overflow: hidden;
      min-height: 0;
      height: 100%;
      width: 100%;
    }
    .settings {
      display: flex;
      justify-content: flex-end;
      padding: 0;
      height: 100%;
    }
    .logo {
      width: 56px;
      height: 56px;
      object-fit: contain;
    }
  `;

  render() {
    return html`
      <div class="header">
        <img class="logo" src="/assets/vite.svg" alt="Logo" />
        <slot name="navbar"></slot>
        <div class="settings">
          <slot name="theme-selector"></slot>
          <slot name="lang-selector"></slot>
        </div>
      </div>
      <div class="content">
        <slot name="content"></slot>
      </div>
    `;
  }
}

customElements.define('desktop-shell', DesktopShell);
