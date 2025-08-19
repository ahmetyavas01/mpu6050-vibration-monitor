const { contextBridge, ipcRenderer } = require('electron');

// Renderer process için güvenli API'ler
contextBridge.exposeInMainWorld('electronAPI', {
  // Monitoring kontrolü
  startMonitoring: () => ipcRenderer.invoke('start-monitoring'),
  stopMonitoring: () => ipcRenderer.invoke('stop-monitoring'),
  
  // ESP32 IP güncelleme
  updateESP32IP: (ip) => ipcRenderer.invoke('update-esp32-ip', ip),
  
  // Veri alma
  onVibrationData: (callback) => {
    ipcRenderer.on('vibration-data', (event, data) => callback(data));
  },
  
  // Event listener temizleme
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  }
});
