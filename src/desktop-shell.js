import { LitElement, html, css } from '../node_modules/lit';

export class DesktopShell extends LitElement {
  static properties = {
    fullscreen: { type: Boolean },
    headerPopupVisible: { type: Boolean },
    headerHidden: { type: Boolean }
  };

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
      position: relative;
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
      padding: calc(var(--swc-scale-factor) * 20px)
        calc(var(--swc-scale-factor) * 24px);
      transition: transform 0.3s ease-in-out;
      z-index: 1000;
    }
    :host(.fullscreen) .header {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        transform: translateY(-100%);
        grid-area: unset;
    }
    :host(.fullscreen) .header.popup-visible {
        transform: translateY(0) !important;
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 1000;
    }
    .header.hidden {
      transform: translateY(-100%);
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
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
    .content.header-hidden {
      grid-template-rows: 0 1fr;
    }
    .hover-trigger {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 10px;
      z-index: 999;
      pointer-events: auto;
      background: transparent;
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
    .navbar {
      margin-left: calc(var(--swc-scale-factor) * 24px);
    }
  `;

  constructor() {
    super();
    console.log('DesktopShell initialized');
    this.headerHidden = false;
    this.fullscreen = false;
    this.headerPopupVisible = false;
    this._hideHeaderTimeout = null;
    window.addEventListener('pwa-reader-toggle-header', this._onToggleHeader.bind(this));
    window.addEventListener('fullscreenchange', this._onFullscreenChange.bind(this));
    window.addEventListener('pwa-reader-toggle-fullscreen', this._onToggleFullscreen.bind(this));
    window.addEventListener('show-header-popup', this._onShowHeaderPopup.bind(this));
    window.addEventListener('hide-header-popup', this._onHideHeaderPopup.bind(this));
  }

  _onFullscreenChange() {
    this.fullscreen = document.fullscreenElement !== null;
    console.log('Desktop shell fullscreen state:', this.fullscreen);
    
    if (!this.fullscreen) {
      this.headerPopupVisible = false;
    }
    this.requestUpdate();
  }

  async _onToggleFullscreen() {
    if (this.fullscreen) {
      await document.exitFullscreen();
    } else {
      await this.requestFullscreen();
    }
  }

  _onShowHeaderPopup() {
    if (this.fullscreen) {
      this.headerPopupVisible = true;
      if (this._hideHeaderTimeout) {
        clearTimeout(this._hideHeaderTimeout);
      }
      this._hideHeaderTimeout = setTimeout(() => {
        this.headerPopupVisible = false;
      }, 2000);
    }
  }

  _onHideHeaderPopup() {
    if (this.fullscreen) {
      if (this._hideHeaderTimeout) {
        clearTimeout(this._hideHeaderTimeout);
        this._hideHeaderTimeout = null;
      }
      this.headerPopupVisible = false;
    }
  }

  firstUpdated() {
    super.firstUpdated();
  }

  _onToggleHeader() {
    console.log('Toggle header clicked');
    const header = this.shadowRoot.querySelector('.header');
    const content = this.shadowRoot.querySelector('.content');
    
    if (header && content) {
      this.headerHidden = !this.headerHidden;
      
      if (this.headerHidden) {
        // Hide header
        header.classList.add('hidden');
        content.classList.add('header-hidden');
        this.style.gridTemplateRows = '0 1fr';
      } else {
        // Show header
        header.classList.remove('hidden');
        content.classList.remove('header-hidden');
        this.style.gridTemplateRows = 'auto 1fr';
      }
      
      console.log('Header hidden state:', this.headerHidden);
    }
  }

  render() {
    console.log('Rendering DesktopShell', this.fullscreen, this.headerPopupVisible, this.headerHidden);
    this.classList.toggle('fullscreen', this.fullscreen);
    return html`
      <div class="header ${this.headerPopupVisible ? 'popup-visible' : ''} ${this.headerHidden ? 'hidden' : ''}">
        <img class="logo" src="/assets/vite.svg" alt="Logo" />
        <slot name="navbar" class="navbar"></slot>
        <div class="settings">
          <slot name="theme-selector"></slot>
          <slot name="lang-selector"></slot>
        </div>
      </div>
      <div class="content">
        <slot name="content"></slot>
      </div>
      ${this.headerHidden ? html`<div class="hover-trigger"></div>` : ''}
    `;
  }
}

customElements.define('desktop-shell', DesktopShell);
