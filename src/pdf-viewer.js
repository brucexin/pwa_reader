import { LitElement, html, css } from 'lit';

export class PdfViewerElement extends LitElement {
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
    iframe {
      width: 100%;
      height: 100%;
      border: none;
      display: block;
    }
    .loading-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: rgba(255, 255, 255, 0.9);
      z-index: 10;
    }
    .loading-text {
      margin-top: calc(var(--swc-scale-factor) * 16px);
      font-size: calc(var(--swc-scale-factor) * 14px);
      color: var(--spectrum-global-color-gray-700);
    }
    .hidden {
      display: none;
    }
    .inactive-placeholder {
      display: none;
    }
  `;

  static properties = {
    pdfUrl: { type: String },
    fileName: { type: String },
    parent: { type: Object },
    currentIndex: { type: Number },
    isLoading: { type: Boolean },
    isActive: { type: Boolean },
    fullscreen: { type: Boolean, reflect: true },
  };

  constructor() {
    super();
    this.pdfUrl = '';
    this.fileName = '';
    this.parent = null;
    this.currentIndex = 0;
    this.isLoading = false;
    this.isActive = false;
    this.fullscreen = false;
  }

  get viewerUrl() {
    if (!this.pdfUrl) return '';
    const encodedUrl = encodeURIComponent(this.pdfUrl);
    return `/mobile-viewer/viewer.html?file=${encodedUrl}`;
  }

  firstUpdated() {
    if (this.isActive && this.pdfUrl) {
      this.isLoading = true;
      // Simulate loading state briefly
      setTimeout(() => {
        this.isLoading = false;
        this.dispatchEvent(new CustomEvent('pdf-loaded', {
          detail: { fileName: this.fileName, url: this.pdfUrl }
        }));
      }, 500);
    }
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    
    if (changedProperties.has('isActive') && this.isActive && this.pdfUrl) {
      this.isLoading = true;
      setTimeout(() => {
        this.isLoading = false;
        this.dispatchEvent(new CustomEvent('pdf-loaded', {
          detail: { fileName: this.fileName, url: this.pdfUrl }
        }));
      }, 500);
    }
  }

  render() {
    // Only render when active (similar to v-if)
    if (!this.isActive) {
      return html`<div class="inactive-placeholder">PDF viewer inactive</div>`;
    }

    if (!this.pdfUrl) {
      return html`<div>No PDF URL provided</div>`;
    }

    return html`
      <div class="loading-container ${this.isLoading ? '' : 'hidden'}">
        <sp-progress-circle size="l" indeterminate></sp-progress-circle>
        <div class="loading-text">Loading ${this.fileName}...</div>
      </div>
      
      <iframe 
        src="${this.viewerUrl}"
        class="${this.isLoading ? 'hidden' : ''}"
        title="PDF Viewer: ${this.fileName}"
        @load=${this._onIframeLoad}>
      </iframe>
    `;
  }

  _onIframeLoad() {
    this.isLoading = false;
    this.dispatchEvent(new CustomEvent('pdf-loaded', {
      detail: { fileName: this.fileName, url: this.pdfUrl }
    }));
  }
}

customElements.define('pdf-viewer', PdfViewerElement);