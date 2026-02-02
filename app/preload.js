const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  licenseLogin: (payload) => ipcRenderer.invoke('license-login', payload),
  adminLogin: (payload) => ipcRenderer.invoke('admin-login', payload),
  getSession: () => ipcRenderer.invoke('get-session'),
  adminApi: (payload) => ipcRenderer.invoke('admin-api', payload),
  clientApi: (payload) => ipcRenderer.invoke('client-api', payload)
});

