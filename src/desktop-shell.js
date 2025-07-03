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
    window.addEventListener('pwa-reader-toggle-header', this._onToggleHeader.bind(this));
  }

  firstUpdated() {
    super.firstUpdated();
    this._setupHoverTrigger();
  }

  _setupHoverTrigger() {
    // Listen for mouse movements at the top of the screen
    document.addEventListener('mousemove', (event) => {
      if (this.headerHidden && event.clientY <= 10) {
        this._showHeader();
      }
    });

    // Hide header when mouse leaves the header area
    const header = this.shadowRoot.querySelector('.header');
    if (header) {
      header.addEventListener('mouseleave', (event) => {
        if (this.headerHidden && event.clientY > 56) {
          this._hideHeaderCompletely();
        }
      });
    }
  }

  _showHeader() {
    const header = this.shadowRoot.querySelector('.header');
    const content = this.shadowRoot.querySelector('.content');
    if (header && this.headerHidden) {
      header.classList.remove('hidden');
      content.classList.remove('header-hidden');
      this.style.gridTemplateRows = 'auto 1fr';
    }
  }

  _hideHeaderCompletely() {
    const header = this.shadowRoot.querySelector('.header');
    const content = this.shadowRoot.querySelector('.content');
    if (header && this.headerHidden) {
      header.classList.add('hidden');
      content.classList.add('header-hidden');
      this.style.gridTemplateRows = '0 1fr';
    }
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
    return html`
      <div class="header">
        <img class="logo" src="/assets/vite.svg" alt="Logo" />
        <slot name="navbar" class="navbar"></slot>
        <div class="settings">
          <slot name="theme-selector"></slot>
          <slot name="lang-selector"></slot>
        </div>
      </div>
      <div class="header-tabs">
        <slot name="header-tabs"></slot>
      </div>
      <div class="content">
        <slot name="content"></slot>
      </div>
      ${this.headerHidden ? html`<div class="hover-trigger"></div>` : ''}
    `;
  }
}

customElements.define('desktop-shell', DesktopShell);
