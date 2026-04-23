const { app, BrowserWindow, screen, ipcMain, globalShortcut } = require('electron');
const path = require('path');
const activeWin = require('active-win');
const https = require('https');

let mainWindow;
let monitoringInterval = null;

// 调用通义千问 API
async function callQwenAPI(prompt, apiKey) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      model: 'qwen-plus',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    });

    const options = {
      hostname: 'dashscope.aliyuncs.com',
      path: '/compatible-mode/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const result = JSON.parse(body);
            resolve(result.choices[0].message.content);
          } catch (error) {
            reject(new Error(`Failed to parse response: ${error.message}`));
          }
        } else {
          reject(new Error(`API request failed: ${res.statusCode} ${body}`));
        }
      });
    });

    req.on('error', (error) => reject(error));
    req.write(data);
    req.end();
  });
}

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: 200,
    height: 60,
    x: width - 220,
    y: 20,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // 监听窗口模式切换
  ipcMain.on('toggle-mode', (event, mode) => {
    const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;

    if (mode === 'expanded') {
      // 展开模式：侧拉面板
      mainWindow.setSize(400, screenHeight);
      mainWindow.setPosition(screenWidth - 400, 0);
      mainWindow.setIgnoreMouseEvents(false);
    } else {
      // 悬浮模式：小胶囊
      mainWindow.setSize(200, 60);
      mainWindow.setPosition(screenWidth - 220, 20);
      mainWindow.setIgnoreMouseEvents(false);
    }
  });

  // 启动窗口监控
  ipcMain.on('start-monitoring', () => {
    if (monitoringInterval) return;

    monitoringInterval = setInterval(async () => {
      try {
        const window = await activeWin();
        if (window && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('active-window-changed', {
            title: window.title,
            owner: window.owner.name,
            path: window.owner.path
          });
        }
      } catch (error) {
        console.error('Failed to get active window:', error);
      }
    }, 5000); // 每5秒检测一次
  });

  // 停止窗口监控
  ipcMain.on('stop-monitoring', () => {
    if (monitoringInterval) {
      clearInterval(monitoringInterval);
      monitoringInterval = null;
    }
  });

  // 注册全局快捷键 Alt+Space
  globalShortcut.register('Alt+Space', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('global-shortcut-triggered');
    }
  });

  // 处理 API 调用
  ipcMain.handle('call-qwen-api', async (event, { prompt, apiKey }) => {
    try {
      const response = await callQwenAPI(prompt, apiKey);
      return { success: true, data: response };
    } catch (error) {
      console.error('API call failed:', error);
      return { success: false, error: error.message };
    }
  });

  // 开发环境加载 Vite 服务器
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // 清理全局快捷键
  globalShortcut.unregisterAll();

  if (process.platform !== 'darwin') {
    app.quit();
  }
});
