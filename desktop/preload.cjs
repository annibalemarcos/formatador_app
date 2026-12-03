const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('formatadorDesktop', {
  zoomIn: () => ipcRenderer.invoke('zoom:in'),
  zoomOut: () => ipcRenderer.invoke('zoom:out')
});
