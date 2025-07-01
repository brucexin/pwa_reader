import { msg } from '@lit/localize';
import { LitElement, html, css } from 'lit';
import {LocalizeElement} from './localize-element';

export class PWAReaderNavBar extends LocalizeElement {
  static styles = css`
    :host {
      display: flex;
      align-items: center;
      padding: 0 1rem;
      background: var(--spectrum-global-color-gray-50, #f4f4f4);
      flex: 1;
      min-width: 0;
      max-width: 100%;
      box-sizing: border-box;
      position: relative;
      padding: 0 calc(var(--swc-scale-factor) * 56px);
    }
    sp-popover {
      position: fixed !important;
      height: auto !important;
      max-height: 300px !important;
      min-height: auto !important;
      width: auto !important;
      z-index: 1000 !important;
    }
    
  `;
  constructor() {
    super();
    this._toggleFileMenu = this.__toggleFileMenu.bind(this);
    this._menuItemClicked = this.__menuItemClicked.bind(this);
    this._showFileMenu = this.__showFileMenu.bind(this);
    this._hideFileMenu = this.__hideFileMenu.bind(this);
  }

  __showFileMenu() {
    const fileMenu = this.shadowRoot.getElementById('file-menu');
    fileMenu.open = true;
  }

  __hideFileMenu() {
    const fileMenu = this.shadowRoot.getElementById('file-menu');
    fileMenu.open = false;
  }

  __toggleFileMenu() {
    const fileMenu = this.shadowRoot.getElementById('file-menu');
    console.log('File menu toggle', fileMenu);
    fileMenu.open = !fileMenu.open;
  }

  __menuItemClicked(event) {
    const menu = event.currentTarget;
    // console.log('Menu item clicked', menu, event);
    const fileMenu = this.shadowRoot.getElementById('file-menu');
    fileMenu.open = false; // Close the menu after clicking an item
   
    switch (menu.value) {
      case 'open-file':
        console.log('Open file clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-open-file', { bubbles: true, composed: true }));
        break;
      case 'open-folder':
        console.log('Open folder clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-open-folder', { bubbles: true, composed: true }));
        break;
      // case 'close-file':
      //   console.log('Close file clicked');
      //   window.dispatchEvent(new CustomEvent('pwa-reader-close-file', { bubbles: true, composed: true }));
      //   break;
      default:
        console.warn('Unknown menu item clicked:', menu.value);
    }
  }

  render() {
    //  <sp-menu size="m" @change=${this._menuItemClicked}>
    //       <sp-menu-item id="open-file">${msg('Open file', { 'id': 'nav-open' })}</sp-menu-item>
    //       <sp-menu-item id="open-folder">${msg('Open Folder', { 'id': 'nav-open-folder' })}</sp-menu-item>
    //       <sp-menu-item id="close-file">${msg('Close File', { 'id': 'nav-close-file' })}</sp-menu-item>
    //     </sp-menu>
    return html`
    <div class="top-nav">
      <sp-top-nav>
        <sp-top-nav-item id="file" href="#file" @mouseenter=${this._showFileMenu} @mouseleave=${this._hideFileMenu}>${msg('File', { 'id': 'nav-file' })}</sp-top-nav-item>
        <sp-top-nav-item href="#about">${msg('About', { 'id': 'nav-about' })}</sp-top-nav-item>
      </sp-top-nav>
      <sp-popover id="file-menu" anchor="file" @mouseenter=${this._showFileMenu} @mouseleave=${this._hideFileMenu}>
        <sp-menu size="m" @change=${this._menuItemClicked}>
          <sp-menu-item value="open-file">${msg('Open file', { 'id': 'nav-open' })}</sp-menu-item>
          <sp-menu-item value="open-folder">${msg('Open Folder', { 'id': 'nav-open-folder' })}</sp-menu-item>
        </sp-menu>
      </sp-popover>
    </div>
    `;
  }
}

customElements.define('pwa-reader-navbar', PWAReaderNavBar);
