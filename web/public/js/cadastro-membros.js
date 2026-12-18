const formMembro = document.getElementById("cadastro_membro");
const igrejaSelect = document.getElementById("membro_igreja_id");
const btnLimparMembro = document.getElementById("btn_limpar_membro");
const statusMembro = document.getElementById("cadastro_membro_status");
const campoCpf = formMembro.querySelector('[name="cpf"]');


function getElectronBridge() {
  return typeof window.getElectronAPI === "function" ? window.getElectronAPI() : null;
}

function setStatusMembro(message, type = "") {
  if (!statusMembro) {
    return;
  }

  statusMembro.textContent = message;
  statusMembro.className = `form_status field_full ${type}`.trim();
}

function clearFieldErrorsMembro() {
  formMembro.querySelectorAll(".invalido").forEach((field) => {
    field.classList.remove("invalido");
  });
}

function applyValidationFeedbackMembro(validation) {
  clearFieldErrorsMembro();

  if (!validation || !validation.fieldErrors) {
    return "";
  }

  const messages = [];

  Object.entries(validation.fieldErrors).forEach(([fieldName, fieldMessages]) => {
    const input = formMembro.querySelector(`[name="${fieldName}"]`);

    if (input) {
      input.classList.add("invalido");
    }

    messages.push(...fieldMessages);
  });

  return messages.join(" | ");
}

function mapearPayloadMembro(dados) {
  const quantidade = Number(dados.quantidade_filhos);
  const filhos = [];

  if (dados.tem_filhos === "sim" && Number.isInteger(quantidade) && quantidade >= 1 && quantidade <= 20) {
    for (let i = 1; i <= quantidade; i++) {
      filhos.push({
        nome: String(dados[`nome_filho_${i}`] || "").trim(),
        data_nascimento: String(dados[`nascimento_filho_${i}`] || "").trim(),
        sexo: String(dados[`sexo_filho_${i}`] || "").trim()
      });
    }
  }
// Ajustar o mapeamento no banco para cada campo faltante
  return {
    igreja_id: Number(dados.igreja_id),
    nome: String(dados.nome || "").trim(),
    cargo: String(dados.cargo || "").trim(),
    endereco: String(dados.endereco || "").trim(),
    bairro:  String(dados.bairro || "").trim(),
    cidade: String(dados.cidade || "").trim(),
    uf: String(dados.uf || "").trim(),
    cep: String(dados.cep || "").replace(/\D/g, ""),
    numero: String(dados.numeroEndereco || "").trim(),
    telefone: String(dados.telefone || "").replace(/\D/g, ""),
    celular: String(dados.celular || "").replace(/\D/g, ""),
    email: String(dados.email || "").trim(),
    rg: String(dados.rg || "").trim(),
    cpf: String(dados.cpf || "").replace(/\D/g, ""),
    titulo_eleitor: String(dados.titulo_eleitor || "").trim(),
    sexo: String(dados.sexo || "").trim(),
    data_nascimento: String(dados.data_nascimento || "").trim(),
    naturalidade: String(dados.naturalidade || "").trim(),
    nacionalidade: String(dados.nacionalidade || "").trim(),
    estado_civil: String(dados.estado_civil || "").trim(),
    data_casamento: String(dados.data_casamento || "").trim(),
    data_batismo: String(dados.data_batismo || "").trim(),
    observacao: String(dados.observacao || "").trim(),
    status: String(dados.status || "").trim(),
    imprimir_cartao: 0,
    json_dados: JSON.stringify({
      ministerio: String(dados.ministerio_extra || "").trim(),
      orgao_emissor: String(dados.orgao_emissor_extra || "").trim(),
      tipo_sanguineo: String(dados.tipo_sanguineo_extra || "").trim(),
      tem_filhos: String(dados.tem_filhos || "").trim(),
      quantidade_filhos: dados.tem_filhos === "sim" ? String(dados.quantidade_filhos || "") : "0",
      filhos
    })
  };
}

function limparFormularioCompleto() {
  formMembro.reset();

  clearFieldErrorsMembro();
  setStatusMembro("");

  const preview = document.getElementById("foto_preview");
  const inputFoto = document.getElementById("foto_membro");
  const quantidadeFilhosBox = document.getElementById("quantidade_filhos_box");
  const camposFilhos = document.getElementById("campos_filhos");
  const quantidadeFilhos = document.getElementById("quantidade_filhos");

  if (inputFoto) {
    inputFoto.value = "";
  }

  if (preview) {
    preview.innerHTML = `<i class="fa-solid fa-user"></i>`;
  }

  if (quantidadeFilhos) {
    quantidadeFilhos.value = "";
    quantidadeFilhos.disabled = true;
  }

  if (quantidadeFilhosBox) {
    quantidadeFilhosBox.hidden = true;
  }

  if (camposFilhos) {
    camposFilhos.innerHTML = "";
    camposFilhos.hidden = true;
  }
}

function initFotoMembro() {
  const inputFoto = document.getElementById("foto_membro");
  const preview = document.getElementById("foto_preview");
  const btn = document.getElementById("btn_foto");

  if (!inputFoto || !preview || !btn) return;

  btn.addEventListener("click", () => {
    inputFoto.click();
  });

  inputFoto.addEventListener("change", () => {
    const file = inputFoto.files[0];

    if (file) {
      const url = URL.createObjectURL(file);
      preview.innerHTML = `<img src="${url}" />`;
    }
  });
}

function initCamposDinamicosFamilia() {
  const temFilhos = document.getElementById("tem_filhos");
  const quantidadeFilhosBox = document.getElementById("quantidade_filhos_box");
  const quantidadeFilhos = document.getElementById("quantidade_filhos");
  const camposFilhos = document.getElementById("campos_filhos");

  if (!temFilhos || !quantidadeFilhosBox || !quantidadeFilhos || !camposFilhos) {
    return;
  }

  function toggleBloco(element, mostrar) {
    element.hidden = !mostrar;
  }

  function limparFilhos() {
    quantidadeFilhos.value = "";
    quantidadeFilhos.disabled = true;
    camposFilhos.innerHTML = "";
    toggleBloco(quantidadeFilhosBox, false);
    toggleBloco(camposFilhos, false);
  }

  limparFilhos();

  temFilhos.addEventListener("change", function () {
    if (this.value === "sim") {
      quantidadeFilhos.disabled = false;
      toggleBloco(quantidadeFilhosBox, true);
      return;
    }

    limparFilhos();
  });

  quantidadeFilhos.addEventListener("input", function () {
    const quantidadeInformada = Number(this.value);
    const quantidade = Number.isInteger(quantidadeInformada) && quantidadeInformada >= 1 && quantidadeInformada <= 20
      ? quantidadeInformada : 0;

    camposFilhos.innerHTML = "";

    if (quantidade <= 0) {
      toggleBloco(camposFilhos, false);
      return;
    }

    toggleBloco(camposFilhos, true);

    for (let i = 1; i <= quantidade; i++) {
      const bloco = document.createElement("section");
      bloco.className = "field_full family_child_block";
      bloco.innerHTML = `
        <h4 class="family_child_title">Filho ${i}</h4>
        <div class="form_grid">
          <label class="field">
            <span>Nome do filho ${i}:*</span>
            <input type="text" name="nome_filho_${i}" placeholder="Digite o nome">
          </label>

          <label class="field">
            <span>Data de nascimento:*</span>
            <input type="date" name="nascimento_filho_${i}">
          </label>

          <label class="field">
            <span>Sexo:*</span>
            <select name="sexo_filho_${i}">
              <option value="" selected disabled>SELECIONE</option>
              <option value="Masculino">Masculino</option>
              <option value="Feminino">Feminino</option>
            </select>
          </label>
        </div>
      `;

      camposFilhos.appendChild(bloco);
    }
  });
}

btnLimparMembro.addEventListener("click", () => {
  limparFormularioCompleto();
});

async function carregarIgrejasParaSelect() {
  const electronAPI = getElectronBridge();

  if (!electronAPI || !electronAPI.igrejas || typeof electronAPI.igrejas.listar !== "function") {
    setStatusMembro("A ponte segura do Electron nao esta disponivel nesta tela.", "error");
    return;
  }

  try {
    const resposta = await electronAPI.igrejas.listar();

    if (!resposta.ok) {
      setStatusMembro(resposta.erro || "Nao foi possivel carregar as igrejas.", "error");
      return;
    }

    igrejaSelect.innerHTML = '<option value="" selected disabled >SELECIONE A IGREJA</option>';

    resposta.data.forEach((igreja) => {
      const option = document.createElement("option");

      if (igreja.status.toUpperCase() == "ATIVA") {
        option.value = igreja.id;
        option.textContent = igreja.nome_igreja;
        igrejaSelect.appendChild(option);
      }
    });

    if (resposta.data.length === 0) {
      setStatusMembro("Cadastre uma igreja antes de cadastrar membros.", "info");
      return;
    }
    setStatusMembro("");
  } catch (error) {
    console.error(error);
    setStatusMembro("Erro inesperado ao carregar a lista de igrejas.", "error");
  }
}

const campoCep = formMembro.querySelector('[name="cep"]');

campoCep.addEventListener("input", (event) => {
  const digitos = event.target.value.replace(/\D/g, "").slice(0, 8);
  event.target.value = digitos.replace(/^(\d{5})(\d)/, "$1-$2");
});

// Os dois campos aceitam telefone fixo (10 dígitos) ou celular (11 dígitos).
formMembro.querySelectorAll('[name="telefone"], [name="celular"]').forEach((campo) => {
  campo.addEventListener("input", (event) => {
    let valor = event.target.value.replace(/\D/g, "").slice(0, 11);
    const tamanhoPrefixo = valor.length === 11 ? 5 : 4;

    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");
    const separador = new RegExp(`(\\d{${tamanhoPrefixo}})(\\d)`);
    event.target.value = valor.replace(separador, "$1-$2");
  });
});

campoCpf.addEventListener("input", (event) => {
  let valor = event.target.value;

  valor = valor.replace(/\D/g, "").slice(0, 11);

  valor = valor.replace(/^(\d{3})(\d)/, "$1.$2");
  valor = valor.replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3");
  valor = valor.replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");

  event.target.value = valor;
});

formMembro.addEventListener("submit", async (event) => {
  event.preventDefault();

  const electronAPI = getElectronBridge();

  if (!electronAPI || !electronAPI.membros || typeof electronAPI.membros.criar !== "function") {
    setStatusMembro("A ponte segura do Electron nao esta disponivel nesta tela.", "error");
    return;
  }

  const dados = new FormData(formMembro);
  const objeto = Object.fromEntries(dados.entries());
  const payload = mapearPayloadMembro(objeto);
  clearFieldErrorsMembro();

  console.log(payload);

  setStatusMembro("Salvando membro no banco de dados...", "info");

  try {
    const resposta = await electronAPI.membros.criar(payload);

    if (resposta.ok !== true) {
      const mensagemValidacao = applyValidationFeedbackMembro(resposta.validation);
      const mensagemErro = mensagemValidacao || resposta.erro;
      setStatusMembro(mensagemErro || "Nao foi possivel salvar o membro.", "error");
      return;
    }

    setStatusMembro(`Membro salvo com sucesso. ID gerado: ${resposta.data.id}`, "success");
    limparFormularioCompleto();
    window.exibirSucessoCadastro("Membro cadastrado com sucesso!");
  } catch (error) {
    console.error(error);
    setStatusMembro("Ocorreu um erro inesperado ao enviar o cadastro do membro.", "error");
  }
});

window.addEventListener("DOMContentLoaded", () => {
  carregarIgrejasParaSelect();
  initFotoMembro();
  initCamposDinamicosFamilia();
});
