const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Store = require('electron-store');
const si = require('systeminformation');
const axios = require('axios');

const store = new Store({ name: 'social-blaster' });

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

async function getDeviceFingerprint() {
  const base = await si.system();
  const disk = await si.diskLayout();
  const cpu = await si.cpu();
  const raw = `${base.uuid}-${disk[0]?.serial || 'noserial'}-${cpu.brand}`;
  // Simple hash
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return `pc-${Math.abs(hash)}`;
}

// IPC: license login (client panel)
ipcMain.handle('license-login', async (event, { licenseKey, email }) => {
  const deviceFingerprint = await getDeviceFingerprint();
  const resp = await axios.post(`${BACKEND_URL}/api/license/client-login`, {
    licenseKey,
    deviceFingerprint,
    clientEmail: email
  });
  const { token, license } = resp.data;
  store.set('clientToken', token);
  store.set('license', license);
  return { token, license };
});

// IPC: admin login
ipcMain.handle('admin-login', async (event, { email, password }) => {
  const resp = await axios.post(`${BACKEND_URL}/api/license/admin-login`, {
    email,
    password
  });
  const { token } = resp.data;
  store.set('adminToken', token);
  return { token };
});

ipcMain.handle('get-session', () => {
  return {
    adminToken: store.get('adminToken') || null,
    clientToken: store.get('clientToken') || null,
    license: store.get('license') || null
  };
});

// IPC helpers for API calls from renderer
ipcMain.handle('admin-api', async (event, { method, url, data }) => {
  const token = store.get('adminToken');
  const resp = await axios({
    method,
    url: `${BACKEND_URL}${url}`,
    data,
    headers: { Authorization: `Bearer ${token}` }
  });
  return resp.data;
});

ipcMain.handle('client-api', async (event, { method, url, data }) => {
  const token = store.get('clientToken');
  const resp = await axios({
    method,
    url: `${BACKEND_URL}${url}`,
    data,
    headers: { Authorization: `Bearer ${token}` }
  });
  return resp.data;
});

