const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {

  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  maximizeWindow: () => ipcRenderer.send('window:maximize'),
  closeWindow: () => ipcRenderer.send('window:close'),
  getWindowState: () => ipcRenderer.invoke('window:get-state'),
  onWindowStateChange: (callback) => {
    if (typeof callback !== 'function') {
      return () => {};
    }

    const listener = (_event, payload) => {
      callback(payload);
    };

    ipcRenderer.on('window:state-changed', listener);
    return () => ipcRenderer.removeListener('window:state-changed', listener);
  },

  getAppInfo: () => ipcRenderer.invoke('app:get-info'),
  ping: () => ipcRenderer.invoke('app:ping'),
  
  igrejas: {
    listar: () => ipcRenderer.invoke('igrejas:listar'),
    criar: (payload) => ipcRenderer.invoke('igrejas:criar', payload)
  },

  membros: {
    listar: () => ipcRenderer.invoke('membros:listar'),
    criar: (payload) => ipcRenderer.invoke('membros:criar', payload)
  }

});
