const createMembrosTable = `
  CREATE TABLE IF NOT EXISTS membros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    igreja_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    cargo TEXT,
    endereco TEXT,
    bairro TEXT,
    cidade TEXT,
    uf TEXT,
    cep TEXT,
    numero TEXT,
    telefone TEXT,
    celular TEXT,
    email TEXT,
    rg TEXT,
    cpf TEXT UNIQUE,
    titulo_eleitor TEXT,
    sexo TEXT,
    data_nascimento TEXT,
    naturalidade TEXT,
    nacionalidade TEXT,
    estado_civil TEXT,
    data_casamento TEXT,
    data_batismo TEXT,
    observacao TEXT,
    status TEXT,
    imprimir_cartao INTEGER DEFAULT 0,
    json_dados TEXT,
    FOREIGN KEY (igreja_id) REFERENCES igrejas(id)
  )
`;

module.exports = { createMembrosTable };