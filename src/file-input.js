// File/folder open (placeholder)
window.openLocalFile = async () => {
  const [fileHandle] = await window.showOpenFilePicker();
  const file = await fileHandle.getFile();
  console.log('Opened file:', file.name);
  window.dispatchEvent(new CustomEvent('pwa-reader-file-opened', {
    bubbles: true,
    composed: true,
    detail: { fileName: file.name, fileHandle }
  }));
};

window.openLocalFolder = async () => {
  const dirHandle = await window.showDirectoryPicker();
  console.log('Opened folder:', dirHandle.name);
  window.dispatchEvent(new CustomEvent('pwa-reader-folder-opened', {
    bubbles: true,
    composed: true,
    detail: { folderName: dirHandle.name, folderHandle:dirHandle }
  }));
};