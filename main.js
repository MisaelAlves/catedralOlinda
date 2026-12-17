const path = require('node:path');
const { app, BrowserWindow, ipcMain } = require('electron');
const { startServer } = require('./src/server.js');
const { validarIgreja } = require('./src/validators/igrejasValidator.js');
const { criarIgreja, listarIgrejas } = require('./src/models/igrejasModel.js');
const { validarMembro } = require('./src/validators/membrosValidator.js');
const { criarMembro, listarMembros } = require('./src/models/membrosModel.js');
const { buscarIgrejaPorId } = require('./src/models/igrejasModel.js');

function isCpfDuplicado(error) {
  return (
    error &&
    typeof error.message === 'string' &&
    error.message.includes('UNIQUE constraint failed: membros.cpf')
  );
}

function registerIpcHandlers() {
  ipcMain.handle('app:get-info', () => ({
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform
  }));

  ipcMain.on('window:minimize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    if (win) {
      win.minimize();
    }
  });

  ipcMain.on('window:maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    if (!win) {
      return;
    }

    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  });

  ipcMain.on('window:close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    if (win) {
      win.close();
    }
  });

  ipcMain.handle('window:get-state', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    return {
      isMaximized: Boolean(win && win.isMaximized())
    };
  });

  ipcMain.handle('app:ping', () => ({
    ok: true,
    timestamp: new Date().toISOString()
  }));

  ipcMain.handle('igrejas:listar', async () => {
    try {
      const igrejas = await listarIgrejas(app);
      return { ok: true, data: igrejas };
    } catch (error) {
      return { ok: false, erro: 'Erro ao listar igrejas no processo principal.' };
    }
  });

  ipcMain.handle('igrejas:criar', async (_event, payload) => {
    try {
      const validation = validarIgreja(payload);

      if (!validation.isValid) {
        return {
          ok: false,
          erro: 'Dados invalidos para criar igreja.',
          validation
        };
      }

      const igreja = await criarIgreja(payload, app);
      return { ok: true, data: igreja };
    } catch (error) {
      return { ok: false, erro: 'Erro ao salvar a igreja no banco de dados.' };
    }
  });

  ipcMain.handle('membros:listar', async () => {
    try {
      const membros = await listarMembros(app);
      return { ok: true, data: membros };
    } catch (error) {
      return { ok: false, erro: 'Erro ao listar membros no processo principal.' };
    }
  });

  ipcMain.handle('membros:criar', async (_event, payload) => {
    try {
      const validation = validarMembro(payload);

      if (!validation.isValid) {
        return {
          ok: false,
          erro: 'Dados invalidos para criar membro.',
          validation
        };
      }

      const igreja = await buscarIgrejaPorId(payload.igreja_id, app);

      if (!igreja) {
        return { ok: false, erro: 'Igreja nao encontrada para vincular o membro.' };
      }

      const membro = await criarMembro(payload, app);
      return { ok: true, data: membro };
    } catch (error) {
      if (isCpfDuplicado(error)) {
        return { ok: false, erro: 'CPF ja cadastrado para outro membro.' };
      }

      return { ok: false, erro: 'Erro ao salvar o membro no banco de dados.' };
    }
  });
}

function bindWindowState(win) {
  const notifyState = () => {
    if (win.isDestroyed()) {
      return;
    }

    win.webContents.send('window:state-changed', {
      isMaximized: win.isMaximized()
    });
  };

  win.on('maximize', notifyState);
  win.on('unmaximize', notifyState);
  win.on('enter-full-screen', notifyState);
  win.on('leave-full-screen', notifyState);
  win.on('ready-to-show', notifyState);
}

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1800,
    height: 920,
    backgroundColor: "#000000",
    frame: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'src', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  bindWindowState(win);
  win.loadURL('http://localhost:3000');
};

app.whenReady().then(async () => {
  registerIpcHandlers();
  await startServer(app);
  createWindow();
}).catch((error) => {
  console.error('Erro ao iniciar a aplicacao:', error);
});
