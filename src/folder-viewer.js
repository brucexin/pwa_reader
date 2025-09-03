import { LitElement, html, css } from '../node_modules/lit';
import './pdf-viewer.js';
import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-flip-horizontal.js';
import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-flip-vertical.js';
import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-full-screen.js';
import '../node_modules/@spectrum-web-components/icons-workflow/icons/sp-icon-full-screen-exit.js';


export class FolderViewerElement extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      padding: 0;
      margin: 0;
      overflow: hidden;
      position: relative;
    }

    /* Hide sidebar when sidebarHidden is true */
    :host([sidebarHidden]) .sidebar {
      display: none;
    }
    
    /* In fullscreen mode, only show sidebar when NOT hidden */
    :host([fullscreen]) .sidebar {
      display: none;
    }
    
    :host([fullscreen]:not([sidebarHidden])) .sidebar {
      display: block;
    }

    .folder-layout {
      display: flex;
      flex-direction: row-reverse; /* This will reverse the order */
      width: 100%;
      height: 100%;
      gap: 0;
    }

    .sidebar {
      flex: 0 1 auto;
      max-width: 280px;
      min-width: 200px;
      height: 100%;
      border-left: 1px solid var(--spectrum-global-color-gray-300); /* Changed from border-right */
      border-right: none; /* Remove the right border */
      overflow-y: auto;
      background-color: var(--spectrum-global-color-gray-50);
      padding-left: calc(var(--swc-scale-factor) * 16px); /* Changed from padding-right */
    }

    /* Remove padding in fullscreen mode */
    :host([fullscreen]) .sidebar {
      padding-left: 0; /* Changed from padding-right */
    }

    .content {
      flex: 1;
      height: 100%;
      min-width: 0;
      overflow: hidden;
    }

    sp-sidenav {
      width: 100%;
      height: 100%;
      border: none;
    }

    pdf-viewer {
      width: 100%;
      height: 100%;
      display: block;
    }

    .loading-message, .no-files-message {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: var(--spectrum-global-color-gray-600);
      font-size: 16px;
    }
  `;

  static properties = {
    name: { type: String },
    files: { type: Array },
    fullscreen: { type: Boolean, reflect: true },
    sidebarHidden: { type: Boolean, reflect: true },
  };

  constructor() {
    super();
    this.name = '';
    this.files = []; // save file handlers of HTML file system api
    this.items = []; // save opened file details
    this.selectedTabIndex = 0; // Default to the first tab
    this.fullscreen = false;
    this.sidebarHidden = false;
    window.addEventListener('pwa-reader-toggle-sidebar', this._onToggleSidebar.bind(this));
  }

  async _openFile(fileIndex) {
    const fileHandle = this.files[fileIndex];
    const file = await fileHandle.getFile();
    this.items[fileIndex] = {
      name: fileHandle.name,
      type: 'file',
      fileURL: URL.createObjectURL(file),
      parent: this
    };
    console.log(`Opened file: ${fileHandle.name} at index ${fileIndex}`);
  }

  firstUpdated() {
    // fill items with null values for each file
    this.items = Array(this.files.length).fill(null);
    this._openFile(0).then(() => {
      console.log('Initialized folder viewer with files:', this.items);
      this.selectedTabIndex = 0; // Select the first tab by default
      this.requestUpdate();
    });
  }

  _onToggleSidebar() {
    console.log('Toggle sidebar clicked in folder-viewer');
    // This should not directly handle the toggle since the state comes from parent
    // The parent (content-element) manages the sidebarHidden state
    console.log('Current sidebar state - fullscreen:', this.fullscreen, 'sidebarHidden:', this.sidebarHidden);
  }

  _onPdfLoaded(event) {
    console.log('PDF loaded:', event.detail);
    // Handle PDF loaded event if needed
  }

  _onPdfError(event) {
    console.error('PDF error:', event.detail.errorMessage);
    // Handle PDF error event if needed
  }

  async _onSelectionChange(event) {
    const selectedIndex = parseInt(event.target.value, 10);
    if (!isNaN(selectedIndex) && selectedIndex >= 0 && selectedIndex < this.files.length) {
      if(this.items[selectedIndex] == null) {
        await this._openFile(selectedIndex);
        console.log('Opened file:', this.files[selectedIndex].name);
      } 
      this.selectedTabIndex = selectedIndex;
      console.log('Selected tab index changed to:', this.selectedTabIndex);
      this.requestUpdate();
    } else {
      console.warn('Invalid selection index:', selectedIndex);
    }
  }

  render() {
    const focusedTab = this.items[this.selectedTabIndex];
    console.log('Rendering folder viewer with focused tab:', focusedTab, this.selectedTabIndex, this.fullscreen);
    
    if(this.files[this.selectedTabIndex] == null) {
      return html`<div class="no-files-message">No files available in this folder.</div>`;
    } else if(focusedTab == null) {
      return html`<div class="loading-message">Loading...</div>`;
    }
    
    return html`
      <div class="folder-layout">
        <div class="sidebar">
          <sp-sidenav defaultValue="0" aria-label="Folder Viewer" @change="${this._onSelectionChange}">
            ${this.files.map((item, index) => html`
              <sp-sidenav-item label="${item.name}" value="${index}" ?selected=${index==this.selectedTabIndex}></sp-sidenav-item>
            `)}
          </sp-sidenav>
        </div>
        <div class="content">
          <pdf-viewer 
            .pdfUrl="${focusedTab.fileURL}"
            .fileName="${focusedTab.name}"
            .currentIndex="${this.selectedTabIndex}"
            .isActive="${this.selectedTabIndex === this.selectedTabIndex}"
            ?fullscreen="${this.fullscreen}"
            @pdf-loaded="${this._onPdfLoaded}"
            @pdf-error="${this._onPdfError}">
          </pdf-viewer>
        </div>
      </div>
    `;
  }
}

customElements.define('folder-viewer', FolderViewerElement);