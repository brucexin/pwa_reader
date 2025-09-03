import { LitElement, html, css } from '../node_modules/lit';
import './pdf-viewer.js';
import './folder-viewer.js';

export class ContentElement extends LitElement {
  static properties = {
    selectedTabIndex: { type: Number },
    isFullscreen: { type: Boolean },
    sidebarHidden: { type: Boolean }
  };

  static styles = css`
    * {
      box-sizing: border-box;
    }
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 0;
      box-sizing: border-box;
      padding: 0;
      margin: 0;
      overflow: hidden;
    }
    .tab-container {
      width: 100%;
      height: 100%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    sp-action-group {
      padding: calc(var(--swc-scale-factor) * 8px) calc(var(--swc-scale-factor) * 16px);
      border-bottom: 1px solid var(--spectrum-global-color-gray-300);
    }
    .content-area {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      width: 100%;
      padding: calc(var(--swc-scale-factor) * 16px);
      margin: 0;
    }
    /* Keep instances alive; hide inactive panes only */
    .tab-pane {
      width: 100%;
      height: 100%;
    }
    .tab-pane[hidden] {
      display: none !important;
    }
  `;

  constructor() {
    super();
    console.log('content-element initialized');
    window.addEventListener('pwa-reader-file-opened', this._onFileOpened.bind(this));
    window.addEventListener('pwa-reader-folder-opened', this._onFolderOpened.bind(this));
    window.addEventListener('pwa-reader-toggle-sidebar', this._onToggleSidebar.bind(this));
    window.addEventListener('fullscreenchange', this._onFullscreenChange.bind(this));
    this.openedFiles = []; // save all opened file detail, it has two type: file and folder.
    this.selectedTabIndex = 0;
    this.isFullscreen = false;
    this.sidebarHidden = false;
    this._boundMouseMove = this._handleMouseMove.bind(this);
  }

  // connectedCallback() {
  //   super.connectedCallback();
  //   window.addEventListener('toggle-fullscreen', (e) => {
  //     console.log('toggle-fullscreen event received', e);
  //     this.fullscreen = e.detail.fullscreen;
  //     if (this.fullscreen) {
  //       window.addEventListener('mousemove', this._boundMouseMove);
  //     } else {
  //       window.removeEventListener('mousemove', this._boundMouseMove);
  //     }
  //     this.requestUpdate();
  //   });
  // }

  // disconnectedCallback() {
  //   super.disconnectedCallback();
  //   window.removeEventListener('mousemove', this._boundMouseMove);
  // }


  async _onFullscreenChange() {
    if (document.fullscreenElement == null) {
      console.log('Exiting fullscreen mode');
      this.isFullscreen = false;
    } else {
      console.log('Entering fullscreen mode');
      this.isFullscreen = true;
    }
    
    // set 'sp-action-group' to display: none when fullscreen
    if (this.isFullscreen) {
      this.classList.add('fullscreen');
      // When entering fullscreen, hide sidebar by default
      if (!this.hasAttribute('data-sidebar-was-set')) {
        this.sidebarHidden = true;
        this.setAttribute('data-sidebar-was-set', 'true');
      }
      // Add mouse move listener for header popup
      const contentArea = this.shadowRoot.querySelector('.content-area');
      if (contentArea) {
        contentArea.addEventListener('mousemove', this._boundMouseMove);
      }
    } else {
      this.classList.remove('fullscreen');
      // When exiting fullscreen, show sidebar by default
      this.sidebarHidden = false;
      this.removeAttribute('data-sidebar-was-set');
      // Remove mouse move listener
      const contentArea = this.shadowRoot.querySelector('.content-area');
      if (contentArea) {
        contentArea.removeEventListener('mousemove', this._boundMouseMove);
      }
    }
    // Optionally, you can also hide the tabs when in fullscreen
    const actionGroup = this.shadowRoot.querySelector('sp-action-group');
    if (actionGroup) {
      actionGroup.style.display = this.isFullscreen ? 'none' : 'flex';
    }
    // Update the layout to fill the screen
    this.style.gridTemplateRows = this.isFullscreen ? '1fr' : 'auto 1fr';
    this.style.gridTemplateColumns = this.isFullscreen ? '1fr' : 'auto 1fr';
    console.log('Fullscreen change detected', document.fullscreenElement, 
      document.fullscreenElement === null, this.isFullscreen);

    this.requestUpdate(); // Force a re-render
  }

  async _tryOpenFile(fileName, fileHandle, parentItem) {
    if(fileName.endsWith('.pdf')) {
      const file = await fileHandle.getFile();
      this.openedFiles.push({
        name: fileName,
        type: 'file',
        fileURL: URL.createObjectURL(file),
        parent: parentItem
      });
      // Auto-select the newly opened tab
      this.selectedTabIndex = this.openedFiles.length - 1;
    } else {
      console.log('Unsupported file type:', fileName);
    }
  }

  async _onFileOpened(event) {
    const { fileName, fileHandle } = event.detail;
    console.log('File opened:', fileName, fileHandle);
    await this._tryOpenFile(fileName, fileHandle);
    this.requestUpdate();
  }

 async  _onFolderOpened(event) {
    const { folderName, folderHandle } = event.detail;
    console.log('Folder opened:', folderName, folderHandle);
    const folderItem = {
      name: folderName,
      type: 'folder',
      handle: folderHandle,
      children: []
    }
    for await (const entry of folderHandle.values()) {
      if (entry.kind === 'file') {
        if(entry.name.endsWith('.pdf')) {
          folderItem.children.push(entry);
        } else {
          console.debug(`Non-PDF file ${entry.name} under folder:${folderName}`);
        }
      }
    }
    if(folderItem.children.length > 0) {
      folderItem.children.sort((a, b) => {
        return a.name.localeCompare(b.name);
      });
      this.openedFiles.push(folderItem);
      // Auto-select the newly opened folder tab
      this.selectedTabIndex = this.openedFiles.length - 1;
      this.requestUpdate();
    } else {
      alert(`No PDF files found in folder: ${folderName}`);
      console.warn(`No PDF files found in folder: ${folderName}`);
    }
  }

  _onTabClick(index) {
    console.log('Tab clicked:', index);
    this.selectedTabIndex = index;
  }

  _onPdfLoaded(event) {
    console.log('PDF loaded:', event.detail);
  }

  _onPdfError(event) {
    console.error('PDF error:', event.detail);
  }

  async _onFileSelected(event) {
    const { fileName, fileHandle, parentFolder } = event.detail;
    console.log('File selected from folder:', fileName, 'in folder:', parentFolder?.name);
    await this._tryOpenFile(fileName, fileHandle, parentFolder);
    this.requestUpdate();
  }

  _handleMouseMove(e) {
    if (this.isFullscreen) {
      console.log('Mouse moved in content area:', e.clientY);
      // Check if mouse is in the top area (accounting for padding)
      if (e.clientY >= 5 && e.clientY <= 25) {
        window.dispatchEvent(new CustomEvent('show-header-popup'));
      } else {
        window.dispatchEvent(new CustomEvent('hide-header-popup'));
      }
    }
  }

  _onToggleSidebar() {
    console.log('Toggle sidebar clicked in content-element');
    this.sidebarHidden = !this.sidebarHidden;
    console.log('Sidebar hidden state:', this.sidebarHidden);
  }

  render() {
    // When no tabs, show empty state
    if (!this.openedFiles || this.openedFiles.length === 0) {
      return html`<div class="content-area">No files or folders opened</div>`;
    }

    const selectedIndex = this.selectedTabIndex;
    const selectedEntry = this.openedFiles[selectedIndex];

    return html`
      <div class="tab-container">
        <sp-action-group selects="single" selected="[${selectedIndex}]">
          ${this.openedFiles.map((entry, index) => {
            console.log(`Rendering tab button ${index}:`, entry.name, entry);
            return html`
              <sp-action-button
                value="${index}"
                ?selected=${selectedIndex === index}
                @click=${() => this._onTabClick(index)}
              >
                ${entry.name}
              </sp-action-button>
            `;
          })}
        </sp-action-group>

        <div class="content-area">
          <!-- Render all tabs once; hide non-selected -->
          ${this.openedFiles.map((entry, index) => html`
            <div class="tab-pane" ?hidden=${selectedIndex !== index}>
              ${entry.type === 'file' ? html`
                <pdf-viewer 
                  .pdfUrl="${entry.fileURL}"
                  .fileName="${entry.name}"
                  .currentIndex="${index}"
                  .isActive="${selectedIndex === index}"
                  ?fullscreen="${this.isFullscreen}"
                  @pdf-loaded="${this._onPdfLoaded}"
                  @pdf-error="${this._onPdfError}">
                </pdf-viewer>
              ` : entry.type === 'folder' ? html`
                <folder-viewer 
                  .name="${entry.name}"
                  .files="${entry.children}"
                  .isActive="${selectedIndex === index}"
                  ?fullscreen="${this.isFullscreen}"
                  ?sidebarHidden="${this.sidebarHidden}">
                </folder-viewer>
              ` : html`
                <div>Unsupported content type: ${entry.type}</div>
              `}
            </div>
          `)}
        </div>
      </div>
    `;
  }
}

customElements.define('pwa-reader-content', ContentElement);