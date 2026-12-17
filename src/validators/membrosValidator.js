const { createValidationResult } = require('./validationResult.js');

function somenteDigitos(valor) {
  return String(valor).replace(/\D/g, '');
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
}

function validarData(data) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(data));
}

function validarMembro(dados) {
  const validation = createValidationResult();

  if (!dados.igreja_id || Number(dados.igreja_id) <= 0) {
    validation.add('igreja_id', 'Igreja e obrigatoria e deve ser valida.', 'required');
  }

  if (!dados.nome || String(dados.nome).trim() === '') {
    validation.add('nome', 'Nome e obrigatorio.', 'required');
  }

  if (dados.cargo && String(dados.cargo).trim().length > 100) {
    validation.add('cargo', 'Cargo deve ter no maximo 100 caracteres.', 'invalid_length');
  }

  if (dados.uf && String(dados.uf).trim().length !== 2) {
    validation.add('uf', 'UF deve ter 2 caracteres.', 'invalid_length');
  }

  if (dados.email && !validarEmail(dados.email)) {
    validation.add('email', 'Email invalido.', 'invalid_format');
  }

  if (dados.cep) {
    const cep = somenteDigitos(dados.cep);
    if (cep.length !== 8) {
      validation.add('cep', 'CEP deve ter 8 digitos.', 'invalid_format');
    }
  }

  if (dados.telefone) {
    const telefone = somenteDigitos(dados.telefone);
    if (telefone.length < 10 || telefone.length > 11) {
      validation.add('telefone', 'Telefone invalido.', 'invalid_format');
    }
  }

  if (dados.celular) {
    const celular = somenteDigitos(dados.celular);
    if (celular.length < 10 || celular.length > 11) {
      validation.add('celular', 'Celular invalido.', 'invalid_format');
    }
  }

  if (dados.cpf) {
    const cpf = somenteDigitos(dados.cpf);
    if (cpf.length !== 11) {
      validation.add('cpf', 'CPF deve ter 11 digitos.', 'invalid_format');
    }
  }

  if (dados.titulo_eleitor) {
    const titulo = somenteDigitos(dados.titulo_eleitor);
    if (titulo.length !== 12) {
      validation.add('titulo_eleitor', 'Titulo de eleitor deve ter 12 digitos.', 'invalid_format');
    }
  }

  if (
    dados.sexo &&
    !['Masculino', 'Feminino', 'Outro'].includes(String(dados.sexo))
  ) {
    validation.add('sexo', 'Sexo invalido.', 'invalid_value');
  }

  if (
    dados.estado_civil &&
    !['Solteiro', 'Casado', 'Divorciado', 'Viuvo', 'Viuva'].includes(String(dados.estado_civil))
  ) {
    validation.add('estado_civil', 'Estado civil invalido.', 'invalid_value');
  }

  if (
    dados.status &&
    !['Ativo', 'Inativo', 'Congregado', 'Visitante'].includes(String(dados.status))
  ) {
    validation.add('status', 'Status invalido.', 'invalid_value');
  }

  if (
    dados.imprimir_cartao !== undefined &&
    ![0, 1, true, false].includes(dados.imprimir_cartao)
  ) {
    validation.add('imprimir_cartao', 'Imprimir cartao deve ser 0, 1, true ou false.', 'invalid_value');
  }

  const camposDeData = [
    'data_nascimento',
    'data_casamento',
    'data_batismo'
  ];

  for (const campo of camposDeData) {
    if (dados[campo] && !validarData(dados[campo])) {
      validation.add(campo, `${campo} deve estar no formato AAAA-MM-DD.`, 'invalid_format');
    }
  }

  if (dados.nome && String(dados.nome).trim().length > 150) {
    validation.add('nome', 'Nome deve ter no maximo 150 caracteres.', 'invalid_length');
  }

  if (dados.observacao && String(dados.observacao).trim().length > 500) {
    validation.add('observacao', 'Observacao deve ter no maximo 500 caracteres.', 'invalid_length');
  }

  return validation.toJSON();
}

module.exports = { validarMembro };
