const express = require('express');
const path = require('node:path');
const { initDb } = require('./initDB.js');
const igrejasRoutes = require('./routes/igrejasRoutes.js');
const membrosRoutes = require('./routes/membrosRoutes.js');

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(express.static(path.join(process.cwd(), 'web')));

app.use('/igrejas', igrejasRoutes);
app.use('/membros', membrosRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'web', 'index.html'));
});

async function startServer(electronApp) {
  await initDb(electronApp);

  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

module.exports = { startServer };
