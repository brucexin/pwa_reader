import { LitElement, html, css } from 'lit';
import './pdf-viewer.js';
import './folder-viewer.js';

export class ContentElement extends LitElement {
  static properties = {
    selectedTabIndex: { type: Number }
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
  `;

  constructor() {
    super();
    console.log('content-element initialized');
    window.addEventListener('pwa-reader-file-opened', this._onFileOpened.bind(this));
    window.addEventListener('pwa-reader-folder-opened', this._onFolderOpened.bind(this));
    window.addEventListener('pwa-reader-toggle-fullscreen', this._onToggleFullScreen.bind(this));
    window.addEventListener('fullscreenchange', this._onFullscreenChange.bind(this));
    this.openedFiles = [];
    this.selectedTabIndex = 0;
    this.isFullscreen = false;
  }

  async _onFullscreenChange() {
    if (document.fullscreenElement === null) {
        this.isFullscreen = false;
    }
    
      // set 'sp-action-group' to display: none when fullscreen
      if (this.isFullscreen) {
        this.classList.add('fullscreen');
      } else {
        this.classList.remove('fullscreen');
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
      document.fullscreenElement === this, this.isFullscreen);
  }

  async _onToggleFullScreen() {
    const isFullscreen = document.fullscreenElement === this;
    if (isFullscreen) {
      await document.exitFullscreen();
    } else {
      await this.requestFullscreen();
      this.isFullscreen = true;
    }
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

  render() {
    // Get the currently selected entry
    const selectedEntry = this.openedFiles[this.selectedTabIndex];
    
    if (!selectedEntry) {
      return html`<div class="content-area">No files or folders opened</div>`;
    }
    
    return html`
      <div class="tab-container">
        <sp-action-group selects="single" selected="[${this.selectedTabIndex}]">
          ${this.openedFiles.map((entry, index) => {
            console.log(`Rendering tab button ${index}:`, entry.name, entry);
            return html`
              <sp-action-button
                value="${index}"
                ?selected=${this.selectedTabIndex === index}
                @click=${() => this._onTabClick(index)}
              >
                ${entry.name}
              </sp-action-button>
            `;
          })}
        </sp-action-group>

        <div class="content-area">
          <!-- Only render the selected tab content -->
          ${selectedEntry.type === 'file' ? html`
            <pdf-viewer 
              .pdfUrl="${selectedEntry.fileURL}"
              .fileName="${selectedEntry.name}"
              .currentIndex="${this.selectedTabIndex}"
              .isActive="${true}"
              @pdf-loaded="${this._onPdfLoaded}"
              @pdf-error="${this._onPdfError}">
            </pdf-viewer>
          ` : selectedEntry.type === 'folder' ? html`
            <folder-viewer 
              .name="${selectedEntry.name}"
              .files="${selectedEntry.children}"
              .isActive="${true}">
            </folder-viewer>
          ` : html`
            <div>Unsupported content type: ${selectedEntry.type}</div>
          `}
        </div>
      </div>
    `;
  }
}

customElements.define('pwa-reader-content', ContentElement);