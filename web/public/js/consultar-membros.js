const filtroMembroNome = document.getElementById("filtro_membro_nome");
const filtroMembroMinisterio = document.getElementById("filtro_membro_ministerio");
const filtroMembroStatus = document.getElementById("filtro_membro_status");
const btnConsultarMembro = document.getElementById("executar_consulta_membro");
const btnLimparMembro = document.getElementById("limpar_consulta_membro");
const listaMembros = document.getElementById("lista_membros");
const metaMembros = document.getElementById("resultado_membros_meta");
const statusMembros = document.getElementById("consulta_membros_status");

let membrosCache = [];

function getElectronBridge() {
  return typeof window.getElectronAPI === "function" ? window.getElectronAPI() : null;
}

function setStatusMembros(message, type = "") {
  if (!statusMembros) {
    return;
  }

  statusMembros.textContent = message;
  statusMembros.className = `form_status ${type}`.trim();
}

function parseJsonDados(jsonDados) {
  if (!jsonDados) {
    return {};
  }

  try {
    return JSON.parse(jsonDados);
  } catch (error) {
    console.error("Nao foi possivel interpretar o json_dados do membro.", error);
    return {};
  }
}

function obterMinisterio(membro) {
  const extras = parseJsonDados(membro.json_dados);
  return extras.ministerio || membro.cargo || "-";
}

function renderMembros(registros) {
  const header = `
    <div class="table_row table_head">
        <span>Nome</span>
        <span>Ministerio</span>
        <span>Telefone</span>
        <span>Status</span>
    </div>
  `;

  if (!registros.length) {
    listaMembros.innerHTML = `${header}
      <div class="table_row">
          <span>Nenhum membro encontrado</span>
          <span>-</span>
          <span>-</span>
          <span>-</span>
      </div>`;
    metaMembros.textContent = "0 registros encontrados";
    return;
  }

  const rows = registros.map((membro) => `
    <div class="table_row">
        <span>${membro.nome || "-"}</span>
        <span>${obterMinisterio(membro)}</span>
        <span>${membro.telefone || membro.celular || "-"}</span>
        <span>${membro.status || "-"}</span>
    </div>
  `).join("");

  listaMembros.innerHTML = header + rows;
  metaMembros.textContent = `${registros.length} registro(s) encontrado(s)`;
}

function aplicarFiltrosMembros() {
  const nome = String(filtroMembroNome.value || "").trim().toLowerCase();
  const ministerio = String(filtroMembroMinisterio.value || "").trim().toLowerCase();
  const status = String(filtroMembroStatus.value || "Todos").trim();

  const filtrados = membrosCache.filter((membro) => {
    const ministerioMembro = obterMinisterio(membro).toLowerCase();
    const matchNome = !nome || String(membro.nome || "").toLowerCase().includes(nome);
    const matchMinisterio = !ministerio || ministerioMembro.includes(ministerio);
    const matchStatus = status === "Todos" || String(membro.status || "").trim() === status;
    return matchNome && matchMinisterio && matchStatus;
  });

  renderMembros(filtrados);
}

async function carregarMembros() {
  const electronAPI = getElectronBridge();

  if (!electronAPI || !electronAPI.membros || typeof electronAPI.membros.listar !== "function") {
    setStatusMembros("A ponte segura do Electron nao esta disponivel nesta tela.", "error");
    return;
  }

  setStatusMembros("Carregando membros...", "info");

  try {
    const resposta = await electronAPI.membros.listar();

    if (!resposta.ok) {
      setStatusMembros(resposta.erro || "Nao foi possivel carregar os membros.", "error");
      return;
    }

    membrosCache = resposta.data;
    setStatusMembros("");
    aplicarFiltrosMembros();
  } catch (error) {
    console.error(error);
    setStatusMembros("Erro inesperado ao listar membros.", "error");
  }
}

btnConsultarMembro.addEventListener("click", () => {
  aplicarFiltrosMembros();
});

btnLimparMembro.addEventListener("click", () => {
  filtroMembroNome.value = "";
  filtroMembroMinisterio.value = "";
  filtroMembroStatus.value = "Todos";
  aplicarFiltrosMembros();
});

window.addEventListener("DOMContentLoaded", () => {
  carregarMembros();
});
