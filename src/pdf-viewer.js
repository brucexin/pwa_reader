import * as pdfjsLib from 'pdfjs-dist';
// pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/build/pdf.worker.min.mjs';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist/build/pdf.worker.min.mjs';

import { LitElement, html, css } from 'lit';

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
    canvas {
      width: 100%;
      height: 100%;
      object-fit: contain;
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
  `;

  static properties = {
    pdfUrl: { type: String },
    fileName: { type: String },
    parent: { type: Object },
    currentIndex: { type: Number },
    isLoading: { type: Boolean },
    loadingProgress: { type: Number },
  };

  constructor() {
    super();
    this.pdfUrl = '';
    this.fileName = '';
    this.parent = null;
    this.currentIndex = 0;
    this.isLoading = false;
    this.loadingProgress = 0;
  }

  async firstUpdated() {
    if (this.pdfUrl) {
      await this.loadPdf(this.pdfUrl);
    }
  }

  async loadPdf(url) {
    this.isLoading = true;
    this.loadingProgress = 0;
    
    try {
      const loadingTask = pdfjsLib.getDocument(url);
      console.log('Loading PDF:', url);
      
      loadingTask.onProgress = (progress) => {
        const percent = progress.total > 0 ? (progress.loaded / progress.total) * 100 : 0;
        this.loadingProgress = Math.round(percent);
        console.log(`Loading progress: ${progress.loaded} / ${progress.total} (${this.loadingProgress}%)`);
      };
      
      const pdfDocument = await loadingTask.promise;
      const pdfData = await pdfDocument.getMetadata();
      
      const info = pdfData.info,
          metadata = pdfData.metadata;

        // Provides some basic debug information
      console.log(
        "PDF " +
          pdfDocument.fingerprints[0] +
          " [" +
          info.PDFFormatVersion +
          " " +
          (info.Producer || "-").trim() +
          " / " +
          (info.Creator || "-").trim() +
          "]" +
          " (PDF.js: " +
          (pdfjsLib.version || "-") +
          ")"
      );
      console.log("PDF Metadata:", metadata);
      
      const page = await pdfDocument.getPage(1);
      
      const canvas = this.shadowRoot.querySelector('canvas');
      const context = canvas.getContext('2d');
      
      // Get the available space
      const containerWidth = this.offsetWidth || 800;
      const containerHeight = this.offsetHeight || 600;
      
      // Calculate scale to fit the container
      const viewport = page.getViewport({ scale: 1 });
      console.log('Viewport dimensions:', viewport.width, viewport.height);
      const scaleX = containerWidth / viewport.width;
      const scaleY = containerHeight / viewport.height;
      const scale = Math.min(scaleX, scaleY) * 0.95; // 95% to leave some padding
      
      const scaledViewport = page.getViewport({ scale });
      
      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;

      const renderContext = {
        canvasContext: context,
        viewport: scaledViewport,
      };
      
      await page.render(renderContext).promise;
      
      // Dispatch loaded event
      this.dispatchEvent(new CustomEvent('pdf-loaded', {
        detail: { fileName: this.fileName, url }
      }));
      
    } catch (error) {
      console.error('Error loading PDF:', error);
      this.dispatchEvent(new CustomEvent('pdf-error', {
        detail: { error, fileName: this.fileName, url }
      }));
    } finally {
      this.isLoading = false;
      this.loadingProgress = 100;
    }
  }

  render() {
    return html`
      <canvas class="${this.isLoading ? 'hidden' : ''}"></canvas>
      <div class="loading-container ${this.isLoading ? '' : 'hidden'}">
        <sp-progress-circle 
          size="l" 
          ?indeterminate=${this.loadingProgress === 0}
          progress="${this.loadingProgress}"
        ></sp-progress-circle>
        <div class="loading-text">
          ${this.loadingProgress > 0 
            ? `Loading ${this.fileName}... ${this.loadingProgress}%`
            : `Loading ${this.fileName}...`
          }
        </div>
      </div>
    `;
  }
}

customElements.define('pdf-viewer', PdfViewer);