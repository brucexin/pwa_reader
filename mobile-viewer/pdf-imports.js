// This file uses Vite aliases and gets processed correctly
import * as pdfjsLib from '@/pdfjs-dist/build/pdf.mjs';
import * as pdfjsViewer from '@/pdfjs-dist/web/pdf_viewer.mjs';

// Make them available globally if needed
window.pdfjsLib = pdfjsLib;
window.pdfjsViewer = pdfjsViewer;
