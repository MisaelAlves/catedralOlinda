const fs = require('node:fs'); // Módulo do Node para mexer com arquivos e pastas.
const path = require('node:path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

/**
 * Retorna o caminho do banco de dados
 * @param {*} electronApp electronApp Instância do app do Electron
 * @returns  {string} Caminho completo do banco, verifica se o app existe e já está empacotado/instalado e retorna o caminho. 
 */

function getDatabaseDirectory(electronApp) { // electronApp é o próprio app 
  if (electronApp && electronApp.isPackaged) {
    return path.join(electronApp.getPath('userData'), 'dadosBD');
  }

  return path.join(process.cwd(), 'dadosBD');
}

function getDatabasePath(electronApp) {
  return path.join(getDatabaseDirectory(electronApp), 'database.db');
}

//start
async function openDb (electronApp) {
  const dataDir = getDatabaseDirectory(electronApp);

  fs.mkdirSync(dataDir, { recursive: true });  // verifica se existe e ignora se já existir

  // Cria/abre o banco
  return open({
    filename: getDatabasePath(electronApp),
    driver: sqlite3.Database
  });
}

module.exports = { openDb, getDatabaseDirectory, getDatabasePath };
