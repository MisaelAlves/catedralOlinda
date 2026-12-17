const { openDb } = require('../configBD.js');

async function criarMembro(dadosMembro, electronApp) {
  const db = await openDb(electronApp);

  const resultado = await db.run(
    `
      INSERT INTO membros (
        igreja_id,
        nome,
        cargo,
        endereco,
        bairro,
        cidade,
        uf,
        cep,
        numero,
        telefone,
        celular,
        email,
        rg,
        cpf,
        titulo_eleitor,
        sexo,
        data_nascimento,
        naturalidade,
        nacionalidade,
        estado_civil,
        data_casamento,
        data_batismo,
        observacao,
        status,
        imprimir_cartao,
        json_dados
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      dadosMembro.igreja_id,
      dadosMembro.nome,
      dadosMembro.cargo,
      dadosMembro.endereco,
      dadosMembro.bairro,
      dadosMembro.cidade,
      dadosMembro.uf,
      dadosMembro.cep,
      dadosMembro.numero,
      dadosMembro.telefone,
      dadosMembro.celular,
      dadosMembro.email,
      dadosMembro.rg,
      dadosMembro.cpf,
      dadosMembro.titulo_eleitor,
      dadosMembro.sexo,
      dadosMembro.data_nascimento,
      dadosMembro.naturalidade,
      dadosMembro.nacionalidade,
      dadosMembro.estado_civil,
      dadosMembro.data_casamento,
      dadosMembro.data_batismo,
      dadosMembro.observacao,
      dadosMembro.status,
      dadosMembro.imprimir_cartao ?? 0,
      dadosMembro.json_dados
    ]
  );

  return {
    id: resultado.lastID,
    ...dadosMembro,
    imprimir_cartao: dadosMembro.imprimir_cartao ?? 0
  };
}

async function listarMembros(electronApp) {
  const db = await openDb(electronApp);

  return db.all(`
    SELECT
      m.id,
      m.igreja_id,
      i.nome_igreja AS igreja_nome,
      m.nome,
      m.cargo,
      m.endereco,
      m.bairro,
      m.cidade,
      m.uf,
      m.cep,
      m.numero,
      m.telefone,
      m.celular,
      m.email,
      m.rg,
      m.cpf,
      m.titulo_eleitor,
      m.sexo,
      m.data_nascimento,
      m.naturalidade,
      m.nacionalidade,
      m.estado_civil,
      m.data_casamento,
      m.data_batismo,
      m.observacao,
      m.status,
      m.imprimir_cartao,
      m.json_dados
    FROM membros m
    INNER JOIN igrejas i ON i.id = m.igreja_id
    ORDER BY m.nome ASC
  `);
}

async function buscarMembroPorId(id, electronApp) {
  const db = await openDb(electronApp);

  return db.get(
    `
      SELECT
        m.id,
        m.igreja_id,
        i.nome_igreja AS igreja_nome,
        m.nome,
        m.cargo,
        m.endereco,
        m.bairro,
        m.cidade,
        m.uf,
        m.cep,
        m.numero,
        m.telefone,
        m.celular,
        m.email,
        m.rg,
        m.cpf,
        m.titulo_eleitor,
        m.sexo,
        m.data_nascimento,
        m.naturalidade,
        m.nacionalidade,
        m.estado_civil,
        m.data_casamento,
        m.data_batismo,
        m.observacao,
        m.status,
        m.imprimir_cartao,
        m.json_dados
      FROM membros m
      INNER JOIN igrejas i ON i.id = m.igreja_id
      WHERE m.id = ?
    `,
    [id]
  );
}

async function atualizarMembro(id, dadosMembro, electronApp) {
  const db = await openDb(electronApp);

  const resultado = await db.run(
    `
      UPDATE membros
      SET
        igreja_id = ?,
        nome = ?,
        cargo = ?,
        endereco = ?,
        bairro = ?,
        cidade = ?,
        uf = ?,
        cep = ?,
        numero = ?,
        telefone = ?,
        celular = ?,
        email = ?,
        rg = ?,
        cpf = ?,
        titulo_eleitor = ?,
        sexo = ?,
        data_nascimento = ?,
        naturalidade = ?,
        nacionalidade = ?,
        estado_civil = ?,
        data_casamento = ?,
        data_batismo = ?,
        observacao = ?,
        status = ?,
        imprimir_cartao = ?,
        json_dados = ?
      WHERE id = ?
    `,
    [
      dadosMembro.igreja_id,
      dadosMembro.nome,
      dadosMembro.cargo,
      dadosMembro.endereco,
      dadosMembro.bairro,
      dadosMembro.cidade,
      dadosMembro.uf,
      dadosMembro.cep,
      dadosMembro.numero,
      dadosMembro.telefone,
      dadosMembro.celular,
      dadosMembro.email,
      dadosMembro.rg,
      dadosMembro.cpf,
      dadosMembro.titulo_eleitor,
      dadosMembro.sexo,
      dadosMembro.data_nascimento,
      dadosMembro.naturalidade,
      dadosMembro.nacionalidade,
      dadosMembro.estado_civil,
      dadosMembro.data_casamento,
      dadosMembro.data_batismo,
      dadosMembro.observacao,
      dadosMembro.status,
      dadosMembro.imprimir_cartao ?? 0,
      dadosMembro.json_dados,
      id
    ]
  );

  return resultado;
}

async function deletarMembro(id, electronApp) {
  const db = await openDb(electronApp);

  const resultado = await db.run(
    `
      DELETE FROM membros
      WHERE id = ?
    `,
    [id]
  );

  return resultado;
}

async function contarMembrosPorIgreja(igrejaId, electronApp) {
  const db = await openDb(electronApp);

  const resultado = await db.get(
    `
      SELECT COUNT(*) AS total
      FROM membros
      WHERE igreja_id = ?
    `,
    [igrejaId]
  );

  return resultado.total;
}

module.exports = {
  criarMembro,
  listarMembros,
  buscarMembroPorId,
  atualizarMembro,
  deletarMembro,
  contarMembrosPorIgreja
};
