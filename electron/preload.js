const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  toggleMode: (mode) => ipcRenderer.send('toggle-mode', mode),
  startMonitoring: () => ipcRenderer.send('start-monitoring'),
  stopMonitoring: () => ipcRenderer.send('stop-monitoring'),
  onActiveWindowChanged: (callback) => ipcRenderer.on('active-window-changed', (event, data) => callback(data)),
  onGlobalShortcut: (callback) => ipcRenderer.on('global-shortcut-triggered', () => callback()),
  callQwenAPI: (prompt, apiKey) => ipcRenderer.invoke('call-qwen-api', { prompt, apiKey })
});
