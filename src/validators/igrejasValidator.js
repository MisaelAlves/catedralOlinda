const { createValidationResult } = require('./validationResult.js');

function somenteDigitos(valor) {
  return String(valor || '').replace(/\D/g, '');
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));
}

function validarData(data) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(data || ''));
}

function validarDataMaiorOuIgualHoje(data) {
  if (!data) return false;

  const hoje = new Date();
  const dataInformada = new Date(data);

  // zera horas para comparar só a data
  hoje.setHours(0, 0, 0, 0);
  dataInformada.setHours(0, 0, 0, 0);

  return dataInformada >= hoje;
}

const ufsValidas = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA',
  'MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN',
  'RS','RO','RR','SC','SP','SE','TO'
];

function validarIgreja(dados) {
  const validation = createValidationResult();

  const nomeIgreja = String(dados.nome_igreja || '').trim();

  if (!nomeIgreja) {
    validation.add('nome_igreja', 'Nome da igreja é obrigatorio.', 'required');
  } else if (nomeIgreja.length > 150) {
    validation.add('nome_igreja', 'Nome muito longo.', 'max_length');
  }

  if (!dados.cnpj || String(dados.cnpj).trim() === '') {
    validation.add('cnpj', 'CNPJ da igreja é obrigatorio.', 'required');
  } else {

    if (dados.cnpj.length !== 14) {
      validation.add('cnpj', 'CNPJ deve ter 14 digitos.', 'invalid_format');
    }
  }

  if (!dados.endereco || String(dados.endereco).trim() === '') {
    validation.add('endereco', 'Endereco é obrigatorio.', 'required');
  }

  if (!dados.numero || String(dados.numero).trim() === '') {
    validation.add('numero', 'Numero é obrigatorio.', 'required');
  }

  if (!dados.cidade || String(dados.cidade).trim() === '') {
    validation.add('cidade', 'Cidade é obrigatoria.', 'required');
  }

  if (!dados.uf || String(dados.uf).trim() === '') {
    validation.add('uf', 'Estado UF é obrigatorio.', 'required');
  } else if (String(dados.uf).trim().length !== 2) {
    validation.add('uf', 'Estado UF deve ter 2 caracteres.', 'invalid_length');
  }else if (!ufsValidas.includes(String(dados.uf).trim().toUpperCase())) {
    validation.add('uf', 'UF invalida.', 'invalid_format');
  }

  if (!dados.cep || String(dados.cep).trim() === '') {
    validation.add('cep', 'CEP é obrigatorio.', 'required');
  } 
  // else {
  //   const cep = somenteDigitos(dados.cep);
  //   if (cep.length !== 8) {
  //     validation.add('cep', 'CEP deve ter 8 digitos.', 'invalid_format');
  //   }
  // }

  if (!dados.data_fundacao || String(dados.data_fundacao).trim() === '') {
    validation.add('data_fundacao', 'Data da fundacao e obrigatoria.', 'required');
  } else if (!validarData(dados.data_fundacao)) {
    validation.add('data_fundacao', 'Data da fundacao deve estar no formato AAAA-MM-DD.', 'invalid_format');
  }else if (validarDataMaiorOuIgualHoje(dados.data_fundacao)) {
    validation.add('data_fundacao', 'A data de fundação não pode ser maior ou igual a data de hoje.', 'invalid_format');
  }

  if (dados.telefone) {
    const telefone = somenteDigitos(dados.telefone);
    if (telefone.length < 10 || telefone.length > 11) {
      validation.add('telefone', 'Telefone deve ter entre 10 e 11 digitos.', 'invalid_format');
    }
  }

  if (dados.email && !validarEmail(dados.email)) {
    validation.add('email', 'Email invalido.', 'invalid_format');
  }

  if (!dados.status || String(dados.status).trim() === '') {
    validation.add('status', 'Status é um campo obrigatório', 'invalid_format');
  }

  return validation.toJSON();
}

module.exports = { validarIgreja };
