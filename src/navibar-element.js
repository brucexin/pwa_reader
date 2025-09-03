import { msg } from '../node_modules/@lit/localize';
import { LitElement, html, css } from '../node_modules/lit';
import {LocalizeElement} from './localize-element';

// Import spectrum-web-components icons
// import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-folder-open.js';
import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-document.js';
// import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-full-screen.js';
import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-column-two-c.js';
import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-view-stack.js';
// import '../node_modules/@spectrum-web-components/icon/sp-icon.js';
// import '@spectrum-web-components/icons/sp-icons-medium.js';


export class PWAReaderNavBar extends LocalizeElement {
  static styles = css`
    :host {
      display: flex;
      align-items: center;
      margin-left: calc(var(--swc-scale-factor) * 24px);
      padding: 0 1rem;
      background: var(--spectrum-global-color-gray-50, #f4f4f4);
      flex: 1;
      min-width: 0;
      max-width: 100%;
      box-sizing: border-box;
      position: relative;
      gap: 8px;
    }

    .action-buttons {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    sp-action-button {
      flex: 0 0 auto;
    }
  `;
  constructor() {
    super();
    this._handleButtonClick = this.__handleButtonClick.bind(this);
  }

  __handleButtonClick(event) {
    const button = event.currentTarget;
    const action = button.dataset.action;
    
    switch (action) {
      case 'open-file':
        console.log('Open file clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-open-file', { bubbles: true, composed: true }));
        break;
      case 'open-folder':
        console.log('Open folder clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-open-folder', { bubbles: true, composed: true }));
        break;
      case 'toggle-fullscreen':
        console.log('Toggle fullscreen clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-toggle-fullscreen', { bubbles: true, composed: true }));
        break;
      case 'toggle-sidebar':
        console.log('Toggle sidebar clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-toggle-sidebar', { bubbles: true, composed: true }));
        break;
      case 'toggle-header':
        console.log('Toggle header clicked');
        window.dispatchEvent(new CustomEvent('pwa-reader-toggle-header', { bubbles: true, composed: true }));
        break;
      default:
        console.warn('Unknown action:', action);
    }
  }

  render() {
    return html`
      <div class="action-buttons">
        <sp-action-button 
          data-action="open-file" 
          @click=${this._handleButtonClick}
          size="s"
          quiet>
          <sp-icon-document slot="icon"></sp-icon-document>
          ${msg('Open File', { 'id': 'nav-open' })}
        </sp-action-button>
        
        <sp-action-button 
          data-action="open-folder" 
          @click=${this._handleButtonClick}
          size="s"
          quiet>
          <sp-icon-folder-open slot="icon"></sp-icon-folder-open>
          ${msg('Open Folder', { 'id': 'nav-open-folder' })}
        </sp-action-button>
        
        <sp-action-button 
          data-action="toggle-fullscreen" 
          @click=${this._handleButtonClick}
          size="s"
          quiet>
          <sp-icon-full-screen slot="icon"></sp-icon-full-screen>
          ${msg('Toggle Fullscreen', { 'id': 'nav-toggle-fullscreen' })}
        </sp-action-button>
        
        <sp-action-button 
          data-action="toggle-sidebar" 
          @click=${this._handleButtonClick}
          size="s"
          quiet>
          <sp-icon-column-two-c slot="icon"></sp-icon-column-two-c>
          ${msg('Toggle Sidebar', { 'id': 'nav-toggle-sidebar' })}
        </sp-action-button>
        
        <sp-action-button 
          data-action="toggle-header" 
          @click=${this._handleButtonClick}
          size="s"
          quiet>
          <sp-icon-view-stack slot="icon"></sp-icon-view-stack>
          ${msg('Toggle Header', { 'id': 'nav-toggle-header' })}
        </sp-action-button>
      </div>
    `;
  }
}

customElements.define('pwa-reader-navbar', PWAReaderNavBar);
