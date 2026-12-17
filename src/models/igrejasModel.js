const { openDb } = require('../configBD.js');

async function criarIgreja(dadosIgreja, electronApp) {
  const db = await openDb(electronApp);

  const resultado = await db.run(
    `
      INSERT INTO igrejas (
        nome_igreja,
        cnpj,
        endereco,
        numero,
        bairro,
        cidade,
        uf,
        cep,
        telefone,
        data_fundacao,
        presidente_local,
        email,
        status,
        observacoes_igreja
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      dadosIgreja.nome_igreja,
      dadosIgreja.cnpj,
      dadosIgreja.endereco,
      dadosIgreja.numero,
      dadosIgreja.bairro,
      dadosIgreja.cidade,
      dadosIgreja.uf,
      dadosIgreja.cep,
      dadosIgreja.telefone,
      dadosIgreja.data_fundacao,
      dadosIgreja.presidente_local,
      dadosIgreja.email,
      dadosIgreja.status,
      dadosIgreja.observacoes_igreja
    ]
  );

  return {
    id: resultado.lastID,
    ...dadosIgreja
  };
}

async function listarIgrejas(electronApp) {
  const db = await openDb(electronApp);

  return db.all(`
    SELECT
      id,
      nome_igreja,
      cnpj,
      endereco,
      bairro,
      cidade,
      uf,
      cep,
      telefone,
      presidente_local,
      email,
      status
    FROM igrejas
    ORDER BY nome_igreja ASC
  `);
}

async function buscarIgrejaPorId(id, electronApp) {
  const db = await openDb(electronApp);

  return db.get(
    `
      SELECT
        id,
        nome_igreja,
        cnpj,
        endereco,
        bairro,
        cidade,
        uf,
        cep,
        telefone,
        presidente_local,
        email
      FROM igrejas
      WHERE id = ?
    `,
    [id]
  );
}

async function atualizarIgreja(id, dadosIgreja, electronApp){
  const db = await openDb(electronApp);

  const resultado = await db.run(
    `
      UPDATE igrejas
      SET
        nome_igreja = ?,
        cnpj = ?,
        endereco = ?,
        bairro = ?,
        cidade = ?,
        uf = ?,
        cep = ?,
        telefone = ?,
        presidente_local = ?,
        email = ?
      WHERE id = ?
    `,
    [
      dadosIgreja.nome_igreja,
      dadosIgreja.cnpj,
      dadosIgreja.endereco,
      dadosIgreja.bairro,
      dadosIgreja.cidade,
      dadosIgreja.uf,
      dadosIgreja.cep,
      dadosIgreja.telefone,
      dadosIgreja.presidente_local,
      dadosIgreja.email,
      id
    ]
  );

  return resultado;
}

async function deletarIgreja(id, electronApp) {
  const db = await openDb(electronApp);

  const resultado = await db.run(
    `
      DELETE FROM igrejas
      WHERE id = ?
    `,
    [id]
  );

  return resultado;
}

module.exports = {
  criarIgreja,
  listarIgrejas,
  buscarIgrejaPorId,
  atualizarIgreja,
  deletarIgreja
};
