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
    this._showViewMenu = this.__showViewMenu.bind(this);
    this._hideViewMenu = this.__hideViewMenu.bind(this);
    this._toggleViewMenu = this.__toggleViewMenu.bind(this);
    this._selectedMenu = "";
  }

  __showFileMenu() {
    const fileMenu = this.shadowRoot.getElementById('file-menu');
    fileMenu.open = true;
    const topnav = this.shadowRoot.getElementById('top-nav');
    console.log('File menu shown', fileMenu, topnav);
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

  __showViewMenu() {
    const viewMenu = this.shadowRoot.getElementById('view-menu');
    viewMenu.open = true;
  }

  __hideViewMenu() {
    const viewMenu = this.shadowRoot.getElementById('view-menu');
    viewMenu.open = false;
  }

  __toggleViewMenu() {
    const viewMenu = this.shadowRoot.getElementById('view-menu');
    console.log('View menu toggle', viewMenu);
    viewMenu.open = !viewMenu.open;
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
      case 'toggle-fullscreen':
        console.log('Toggle fullscreen clicked');
        break;
      case 'toggle-sidebar':
        console.log('Toggle sidebar clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-toggle-sidebar', { bubbles: true, composed: true }));
        break;
        case 'toggle-header':
        console.log('Toggle header clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-toggle-header', { bubbles: true, composed: true }));
        break;
      // case 'toggle-rtl':
      default:
        console.warn('Unknown menu item clicked:', menu.value);
    }
  }

  render() {
    return html`
    <div class="top-nav">
      <sp-top-nav id="top-nav" quiet>
        <sp-top-nav-item id="file"  @mouseenter=${this._showFileMenu} @mouseleave=${this._hideFileMenu}>${msg('File', { 'id': 'nav-file' })}</sp-top-nav-item>
        <sp-top-nav-item id="view" @mouseenter=${this._showViewMenu} @mouseleave=${this._hideViewMenu}>${msg('View', { 'id': 'nav-view' })}</sp-top-nav-item>
      </sp-top-nav>
      <sp-popover id="file-menu" anchor="file" @mouseenter=${this._showFileMenu} @mouseleave=${this._hideFileMenu}>
        <sp-menu size="m" @change=${this._menuItemClicked}>
          <sp-menu-item value="open-file">${msg('Open file', { 'id': 'nav-open' })}</sp-menu-item>
          <sp-menu-item value="open-folder">${msg('Open Folder', { 'id': 'nav-open-folder' })}</sp-menu-item>
        </sp-menu>
      </sp-popover>
      <sp-popover id="view-menu" anchor="view" @mouseenter=${this._showViewMenu} @mouseleave=${this._hideViewMenu}>
        <sp-menu size="m" @change=${this._menuItemClicked}>
          <sp-menu-item value="toggle-fullscreen">${msg('Toggle Fullscreen', { 'id': 'nav-toggle-fullscreen' })}</sp-menu-item>
          <sp-menu-item value="toggle-sidebar">${msg('Toggle Sidebar', { 'id': 'nav-toggle-sidebar' })}</sp-menu-item>
          <sp-menu-item value="toggle-header">${msg('Toggle Header', { 'id': 'nav-toggle-header' })}</sp-menu-item>
        </sp-menu>
      </sp-popover>
    </div>
    `;
  }
}

customElements.define('pwa-reader-navbar', PWAReaderNavBar);
