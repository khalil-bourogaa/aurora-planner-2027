const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('auroraDesktop', {
  platform: process.platform,
  isElectron: true,
});
