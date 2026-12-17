const form = document.getElementById("cadastro_igreja");
const btnLimpar = document.querySelector(".btn-secondary");
const statusMessage = document.getElementById("cadastro_igreja_status");

function setStatus(message, type = "") {
  if (!statusMessage) {
    return;
  }

  statusMessage.textContent = message;
  statusMessage.className = `form_status field_full ${type}`.trim();
}

function clearFieldErrors() {
  form.querySelectorAll(".invalido").forEach((field) => {
    field.classList.remove("invalido");
  });
}

function applyValidationFeedback(validation) {
  clearFieldErrors();

  if (!validation || !validation.fieldErrors) {
    return "";
  }

  const aliases = {
    numero: "numeroEndereco"
  };

  const messages = [];

  Object.entries(validation.fieldErrors).forEach(([fieldName, fieldMessages]) => {
    const targetName = aliases[fieldName] || fieldName;
    const input = form.querySelector(`[name="${targetName}"]`);

    if (input) {
      input.classList.add("invalido");
    }

    messages.push(...fieldMessages);
  });

  return messages.join(" | ");
}

function mapearDadosFormulario(dados) {
  const enderecoCompleto = [dados.endereco, dados.numeroEndereco]
    .filter(Boolean)
    .join(", ");

  return {
    nome_igreja: String(dados.nome_igreja || "").trim(),
    cnpj: String(dados.cnpj.replace(/[^A-Z0-9]/gi, "") || "").trim(),
    enderecoCompleto: enderecoCompleto,
    endereco: String(dados.endereco|| "").trim(),
    bairro: String(dados.bairro || "").trim(),
    cidade: String(dados.cidade || "").trim(),
    uf: String(dados.uf || "").trim().toUpperCase(),
    numero: String(dados.numeroEndereco || "").trim().toUpperCase(),
    cep: String(dados.cep || "").replace(/\D/g, ""),
    telefone: String(dados.telefone || "").replace(/\D/g, ""),
    presidente_local: String(dados.presidente_local || "").trim(),
    data_fundacao: String(dados.data_fundacao || "").trim(),
    email: String(dados.email || "").trim(),
    status: String(dados.status || "").trim(),
    observacoes_igreja: String(dados.observacoes_igreja || "").trim()
  };
}

function validarCNPJAlpha(cnpj) {
  const limpo = cnpj.replace(/[^A-Z0-9]/gi, '');

  return limpo.length === 14;
}

// Start   ===========================================
btnLimpar.addEventListener("click", () => {
  form.reset();
  clearFieldErrors();
  setStatus("");
});


//===
// Aqui estou  adicionando mascara p/ CNPJ aqui estou aceitando Alpha numerico tambem
const campoCnpj = document.querySelector('[name="cnpj"]');

campoCnpj.addEventListener("input", (e) => {
  let v = e.target.value.toUpperCase();

  // remove tudo que não é letra ou número
  v = v.replace(/[^A-Z0-9]/g, "");

  // limita tamanho
  v = v.slice(0, 14);

  // aplica máscara
  v = v.replace(/^([A-Z0-9]{2})([A-Z0-9])/, "$1.$2");
  v = v.replace(/^([A-Z0-9]{2})\.([A-Z0-9]{3})([A-Z0-9])/, "$1.$2.$3");
  v = v.replace(/\.([A-Z0-9]{3})([A-Z0-9])/, ".$1/$2");
  v = v.replace(/([A-Z0-9]{4})([A-Z0-9])$/, "$1-$2");

  e.target.value = v;
});

campoCnpj.addEventListener("keypress", (e) => {
  if (!/[a-zA-Z0-9]/.test(e.key)) {
    e.preventDefault();
  }
});

campoCnpj.addEventListener("blur", () => {
  if (!validarCNPJAlpha(campoCnpj.value)) {
    campoCnpj.classList.add("invalido");
  } else {
    campoCnpj.classList.remove("invalido");
  }
});


//====
// Máscara do CEP: oito dígitos, com hífen apenas na exibição.
const campoCep = form.querySelector('[name="cep"]');

campoCep.addEventListener("input", (event) => {
  const digitos = event.target.value.replace(/\D/g, "").slice(0, 8);
  event.target.value = digitos.replace(/^(\d{5})(\d)/, "$1-$2");
});

//=== Mascara para o campo telefone ou celular
const campoTelefone = document.querySelector('[name="telefone"]');

campoTelefone.addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "");

  // limita entre 10 (fixo) e 11 (celular)
  v = v.slice(0, 11);

  // aplica máscara
  if (v.length <= 10) {
    // telefone fixo: (00) 0000-0000
    v = v.replace(/^(\d{2})(\d)/, "($1) $2");
    v = v.replace(/(\d{4})(\d)/, "$1-$2");
  } else {
    // celular: (00) 00000-0000
    v = v.replace(/^(\d{2})(\d)/, "($1) $2");
    v = v.replace(/(\d{5})(\d)/, "$1-$2");
  }

  e.target.value = v;
});


//Validação do formulário pegando os dados para adicionar ao banco
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const electronAPI = typeof window.getElectronAPI === "function" ? window.getElectronAPI() : null;
  
  // Validando caso não estiver chamando corretamente o serviço
  if (!electronAPI || !electronAPI.igrejas || typeof electronAPI.igrejas.criar !== "function") {
    setStatus("A ponte segura do Electron nao esta disponivel nesta tela.", "error");
    return;
  }

  const dados = new FormData(form);
  const objeto = Object.fromEntries(dados.entries());
  const payload = mapearDadosFormulario(objeto);
  clearFieldErrors();

  console.log(payload);
  setStatus("Salvando igreja no banco de dados...", "info");

  try {
    const resposta = await electronAPI.igrejas.criar(payload);

    if (resposta.ok !== true) {
      const mensagemValidacao = applyValidationFeedback(resposta.validation);
      const mensagemErro = mensagemValidacao || resposta.erro;
      setStatus(mensagemErro || "Nao foi possivel salvar o cadastro.", "error");
      return;
    }

    setStatus(`Cadastro salvo com sucesso. ID gerado: ${resposta.data.id}`, "success");
    form.reset();
    window.exibirSucessoCadastro("Igreja cadastrada com sucesso!");
  } catch (error) {
    console.error(error);
    setStatus("Ocorreu um erro inesperado ao enviar o cadastro.", "error");
  }
});


