const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const { spawn } = require('node:child_process');
const path = require('node:path');

let backendProcess;
let mainWindow;

function getBackendExecutable() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'FormatadorApp', 'FormatadorApp.exe');
  }
  return path.resolve(__dirname, '..', 'dist', 'FormatadorApp', 'FormatadorApp.exe');
}

function startBackend() {
  return new Promise((resolve, reject) => {
    const executable = getBackendExecutable();
    backendProcess = spawn(executable, [], {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        FORMATADOR_PORT: '0',
        FORMATADOR_OPEN_BROWSER: '0',
        PYTHONUNBUFFERED: '1'
      }
    });

    let output = '';
    let settled = false;
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('O servidor local demorou para iniciar.'));
      }
    }, 20000);

    const consume = chunk => {
      output += chunk.toString();
      const match = output.match(/FORMATADOR_READY=(http:\/\/127\.0\.0\.1:\d+)/);
      if (match && !settled) {
        settled = true;
        clearTimeout(timeout);
        resolve(match[1]);
      }
      if (output.length > 4096) output = output.slice(-2048);
    };

    backendProcess.stdout.on('data', consume);
    backendProcess.stderr.on('data', chunk => {
      output += chunk.toString();
      if (output.length > 4096) output = output.slice(-2048);
    });
    backendProcess.once('error', error => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(error);
      }
    });
    backendProcess.once('exit', code => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(new Error(`O servidor local encerrou durante a inicialização (código ${code}). ${output}`));
      }
    });
  });
}

async function createWindow() {
  try {
    const url = await startBackend();
    mainWindow = new BrowserWindow({
      width: 1440,
      height: 960,
      minWidth: 980,
      minHeight: 680,
      show: false,
      backgroundColor: '#f5f7fb',
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });

    mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    mainWindow.once('ready-to-show', () => mainWindow.show());
    await mainWindow.loadURL(url);
  } catch (error) {
    dialog.showErrorBox('Não foi possível iniciar o Formatador App', error.message);
    app.quit();
  }
}

function adjustZoom(direction) {
  if (!mainWindow || mainWindow.isDestroyed()) return 1;
  const webContents = mainWindow.webContents;
  const next = Math.min(2, Math.max(0.5, webContents.getZoomFactor() + direction * 0.1));
  webContents.setZoomFactor(next);
  return next;
}

ipcMain.handle('zoom:in', () => adjustZoom(1));
ipcMain.handle('zoom:out', () => adjustZoom(-1));

app.whenReady().then(createWindow);

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('before-quit', () => {
  if (backendProcess && !backendProcess.killed) backendProcess.kill();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
