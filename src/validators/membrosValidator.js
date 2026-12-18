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
    validation.add('igreja_id', 'Igreja é obrigatória e deve ser válida.', 'required');
  }

  if (!dados.nome || String(dados.nome).trim() === '') {
    validation.add('nome', 'Nome é obrigatorio.', 'required');
  }

  if(dados.cpf === '') {
    validation.add('cpf', 'CPF é obrigatório.', 'required');
  }

  if (!dados.cargo || String(dados.cargo).trim() === '') {
    validation.add('cargo', 'Cargo é obrigatório.', 'required');
  } else if (String(dados.cargo).trim().length > 100) {
    validation.add('cargo', 'Cargo deve ter no máximo 100 caracteres.', 'invalid_length');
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
      validation.add('cpf', 'CPF deve ter 11 digitos númericos.', 'invalid_format');
    }
  }

  // if (dados.titulo_eleitor) {
  //   const titulo = somenteDigitos(dados.titulo_eleitor);
  //   if (titulo.length !== 12) {
  //     validation.add('titulo_eleitor', 'Titulo de eleitor deve ter 12 digitos.', 'invalid_format');
  //   }
  // }

  if (!dados.sexo || String(dados.sexo).trim() === '') {
    validation.add('sexo', 'Sexo é obrigatório.', 'required');
  } else if (!['Masculino', 'Feminino', 'Outro'].includes(String(dados.sexo))) {
    validation.add('sexo', 'Sexo invalido.', 'invalid_value');
  }
  
  if (!dados.estado_civil || String(dados.estado_civil).trim() === '') {
    validation.add('estado_civil', 'Estado civil é obrigatório.', 'required');
  } else if (!['solteiro', 'casado', 'divorciado', 'viuvo', 'viuva', 'separado', 'desquitado'].includes(String(dados.estado_civil))) {
    validation.add('estado_civil', 'Estado civil invalido.', 'invalid_value');
  }

  if (!dados.status || String(dados.status).trim() === '') {
    validation.add('status', 'Status é obrigatório.', 'required');
  } else if (!['ativo', 'inativo', 'pendente'].includes(String(dados.status))) {
    validation.add('status', 'Status invalido.', 'invalid_value');
  }

  if (dados.cargo && !['pastor', 'evangelista', 'presbitero', 'diacono', 'trabalhador', 'missionario', 'congregado', 'membro'].includes(String(dados.cargo))) {
    validation.add('cargo', 'Cargo invalido.', 'invalid_value');
  }

  if (dados.imprimir_cartao !== undefined && ![0, 1, true, false].includes(dados.imprimir_cartao)) {
    validation.add('imprimir_cartao', 'Imprimir cartao deve ser 0, 1, true ou false.', 'invalid_value');
  }

  if (!dados.data_nascimento || String(dados.data_nascimento).trim() === '') {
    validation.add('data_nascimento', 'Data de nascimento é obrigatória.', 'required');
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


   let familia = {};
  try {
    familia = JSON.parse(dados.json_dados || '{}');
    if (!familia || typeof familia !== 'object' || Array.isArray(familia)) familia = {};
  } catch {
    validation.add('tem_filhos', 'Dados dos filhos inválidos.', 'invalid_format');
  }

  if (!['sim', 'nao'].includes(familia.tem_filhos)) {
    validation.add('tem_filhos', 'Informe se tem filhos.', 'required');
  } else if (familia.tem_filhos === 'sim') {
    const quantidade = Number(familia.quantidade_filhos);
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 20) {
      validation.add('quantidade_filhos', 'Informe uma quantidade inteira de filhos entre 1 e 20.', 'invalid_value');
    } else {
      const filhos = Array.isArray(familia.filhos) ? familia.filhos : [];
      if (filhos.length !== quantidade) {
        validation.add('quantidade_filhos', 'Preencha os dados de todos os filhos informados.', 'invalid_length');
      }
      for (let i = 0; i < quantidade; i++) {
        const filho = filhos[i] || {};
        const numero = i + 1;
        if (!filho.nome || String(filho.nome).trim() === '') {
          validation.add(`nome_filho_${numero}`, `Nome do filho ${numero} é obrigatório.`, 'required');
        }
        if (!filho.data_nascimento || String(filho.data_nascimento).trim() === '') {
          validation.add(`nascimento_filho_${numero}`, `Data de nascimento do filho ${numero} é obrigatória.`, 'required');
        } else if (!validarData(filho.data_nascimento)) {
          validation.add(`nascimento_filho_${numero}`, `Data de nascimento do filho ${numero} deve estar no formato AAAA-MM-DD.`, 'invalid_format');
        }
        if (!['Masculino', 'Feminino'].includes(filho.sexo)) {
          validation.add(`sexo_filho_${numero}`, `Selecione o sexo do filho ${numero}.`, 'invalid_value');
        }
      }
    }
  }
  

  return validation.toJSON();
}

module.exports = { validarMembro };
