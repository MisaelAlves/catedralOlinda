const { openDb } = require('./configBD.js');
const { createIgrejasTable } = require('./tables/igrejasTable.js');
const { createMembrosTable } = require('./tables/membrosTable.js');


async function initDb(electronApp) {
  const db = await openDb(electronApp);

  await db.exec('PRAGMA foreign_keys = ON'); //serve para ativar o controle de chave estrangeira no SQLite.

  await db.exec(createIgrejasTable);
  await db.exec(createMembrosTable);

  return db;
}

module.exports = { initDb };
