const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const axios = require('axios');

let mainWindow;
let dataInterval;

// ESP32 IP adresi (sizin IP adresiniz)
const ESP32_IP = 'http://192.168.0.33';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'default',
    resizable: true,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, 'assets/icon.png') // İsteğe bağlı ikon
  });

  mainWindow.loadFile('index.html');

  // Development modunda DevTools'u aç
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  // Uygulama kapandığında interval'ı temizle
  mainWindow.on('closed', () => {
    if (dataInterval) {
      clearInterval(dataInterval);
    }
    mainWindow = null;
  });
}

// ESP32'den veri çekme fonksiyonu
async function fetchVibrationData() {
  try {
    const response = await axios.get(`${ESP32_IP}/data`, { timeout: 5000 });
    const data = response.data;
    
    // Renderer process'e veri gönder
    if (mainWindow && mainWindow.webContents) {
      mainWindow.webContents.send('vibration-data', {
        vibration: data.vibration,
        timestamp: Date.now(),
        connected: true
      });
    }
    
    return true;
  } catch (error) {
    console.log('ESP32 bağlantı hatası:', error.message);
    
    // Bağlantı hatası durumunda renderer'a bildir
    if (mainWindow && mainWindow.webContents) {
      mainWindow.webContents.send('vibration-data', {
        vibration: 0,
        timestamp: Date.now(),
        connected: false,
        error: error.message
      });
    }
    
    return false;
  }
}

// IPC handler'ları
ipcMain.handle('start-monitoring', () => {
  console.log('Vibration monitoring başlatıldı');
  
  // Önceki interval varsa temizle
  if (dataInterval) {
    clearInterval(dataInterval);
  }
  
  // 100ms'de bir veri çek
  dataInterval = setInterval(fetchVibrationData, 100);
  
  // İlk veriyi hemen çek
  fetchVibrationData();
  
  return true;
});

ipcMain.handle('stop-monitoring', () => {
  console.log('Vibration monitoring durduruldu');
  
  if (dataInterval) {
    clearInterval(dataInterval);
    dataInterval = null;
  }
  
  return true;
});

// ESP32 IP adresini güncelleme
ipcMain.handle('update-esp32-ip', (event, newIP) => {
  ESP32_IP = newIP;
  console.log('ESP32 IP güncellendi:', ESP32_IP);
  return true;
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
