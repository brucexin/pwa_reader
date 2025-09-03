import { LitElement, html, css } from '../node_modules/lit';

export class PdfViewer extends LitElement {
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
    isActive: { type: Boolean },
    fullscreen: { type: Boolean },
    // NEW: locale support
    locale: { type: String },
  };

  constructor() {
    super();
    this.pdfUrl = '';
    this.fileName = '';
    this.isActive = false;
    this.fullscreen = false;
    this.locale = navigator.language || 'en-us'; // default
    // this.locale = 'zh-cn';
    this.isLoading = false;
    this._lastLoadedKey = null;
    this._iframe = null;
  }

  // Avoid re-render on isActive-only changes so the iframe stays mounted
  shouldUpdate(changed) {
    if (changed.size === 1 && changed.has('isActive')) return false;
    return true;
  }

  firstUpdated() {
    this._iframe = this.shadowRoot.querySelector('iframe');
    if (this.pdfUrl) this._ensureLoaded(true);
  }

  updated(changed) {
    if (changed.has('pdfUrl') || changed.has('locale')) {
      this._ensureLoaded(true);
    }
    // fullscreen/style-only changes do not reload the PDF
  }

  // Public API: change viewer locale (e.g., 'en-US', 'zh-CN', 'fr-FR')
  setLocale(locale) {
    if (!locale || locale === this.locale) return;
    this.locale = locale; // triggers updated() -> _ensureLoaded(true)
  }

  _ensureLoaded(force = false) {
    if (!this._iframe || !this.pdfUrl) return;
    const key = `${this.pdfUrl}|${this.locale}`;
    if (!force && this._lastLoadedKey === key) return;

    this._lastLoadedKey = key;
    this.isLoading = true;

    // Pass locale to the generic viewer via query param
    const viewerUrl =
      `/pdfjs-generic/web/viewer.html?` +
      `file=${encodeURIComponent(this.pdfUrl)}&` +
      `locale=${encodeURIComponent(this.locale)}`;

    if (this._iframe.src !== viewerUrl) {
      this._iframe.src = viewerUrl;
    }
  }

  render() {
    // Keep the iframe in the DOM even when inactive to avoid reloads
    return html`
      <div class="loading-container ${this.isLoading ? '' : 'hidden'}">
        <sp-progress-circle size="l" indeterminate></sp-progress-circle>
        <div class="loading-text">Loading ${this.fileName || ''}...</div>
      </div>

      <iframe
        title="PDF Viewer: ${this.fileName || ''}"
        @load=${this._onIframeLoad}>
      </iframe>
    `;
  }

  _onIframeLoad() {
    this.isLoading = false;
    this.dispatchEvent(new CustomEvent('pdf-loaded', {
      detail: { fileName: this.fileName, url: this.pdfUrl, locale: this.locale }
    }));
  }
}

customElements.define('pdf-viewer', PdfViewer);