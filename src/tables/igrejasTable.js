const createIgrejasTable = `
  CREATE TABLE IF NOT EXISTS igrejas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_igreja TEXT NOT NULL,
    cnpj TEXT,
    endereco TEXT,
    numero TEXT,
    bairro TEXT,
    cidade TEXT,
    uf TEXT,
    cep TEXT,
    telefone TEXT,
    data_fundacao TEXT,
    presidente_local TEXT,
    email TEXT,
    status TEXT NOT NULL DEFAULT 'ativa' 
        CHECK (status IN ('ativa', 'inativa', 'pendente')),
    observacoes_igreja TEXT
  )
`;

module.exports = { createIgrejasTable };