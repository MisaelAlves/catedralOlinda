const filtroIgrejaNome = document.getElementById("filtro_igreja_nome");
const filtroIgrejaCidade = document.getElementById("filtro_igreja_cidade");
const filtroIgrejaStatus = document.getElementById("filtro_igreja_status");
const btnConsultarIgreja = document.getElementById("executar_consulta_igreja");
const btnLimparIgreja = document.getElementById("limpar_consulta_igreja");
const listaIgrejas = document.getElementById("lista_igrejas");
const metaIgrejas = document.getElementById("resultado_igrejas_meta");
const statusIgrejas = document.getElementById("consulta_igrejas_status");

let igrejasCache = [];

function getElectronBridge() {
  return typeof window.getElectronAPI === "function" ? window.getElectronAPI() : null;
}

function setStatusIgrejas(message, type = "") {
  if (!statusIgrejas) {
    return;
  }

  statusIgrejas.textContent = message;
  statusIgrejas.className = `form_status ${type}`.trim();
}

function renderIgrejas(registros) {
  const header = `
    <div class="table_row table_head">
        <span>Igreja</span>
        <span>Cidade</span>
        <span>Dirigente</span>
        <span>Status</span>
    </div>
  `;

  if (!registros.length) {
    listaIgrejas.innerHTML = `${header}
      <div class="table_row">
          <span>Nenhuma igreja encontrada</span>
          <span>-</span>
          <span>-</span>
          <span>-</span>
      </div>`;
    metaIgrejas.textContent = "0 registros encontrados";
    return;
  }

  const rows = registros.map((igreja) => `
    <div class="table_row">
        <span>${igreja.nome_igreja || "-"}</span>
        <span>${igreja.cidade || "-"}</span>
        <span>${igreja.presidente_local || "-"}</span>
        <span>Ativa</span>
    </div>
  `).join("");

  listaIgrejas.innerHTML = header + rows;
  metaIgrejas.textContent = `${registros.length} registro(s) encontrado(s)`;
}

function aplicarFiltrosIgrejas() {
  const nome = String(filtroIgrejaNome.value || "").trim().toLowerCase();
  const cidade = String(filtroIgrejaCidade.value || "").trim().toLowerCase();
  const status = String(filtroIgrejaStatus.value || "Todas").trim();

  const filtradas = igrejasCache.filter((igreja) => {
    const matchNome = !nome || String(igreja.nome_igreja || "").toLowerCase().includes(nome);
    const matchCidade = !cidade || String(igreja.cidade || "").toLowerCase().includes(cidade);
    const matchStatus = status === "Todas" || status === "Ativa";
    return matchNome && matchCidade && matchStatus;
  });

  renderIgrejas(filtradas);
}

async function carregarIgrejas() {
  const electronAPI = getElectronBridge();

  if (!electronAPI || !electronAPI.igrejas || typeof electronAPI.igrejas.listar !== "function") {
    setStatusIgrejas("A ponte segura do Electron nao esta disponivel nesta tela.", "error");
    return;
  }

  setStatusIgrejas("Carregando igrejas...", "info");

  try {
    const resposta = await electronAPI.igrejas.listar();

    if (!resposta.ok) {
      setStatusIgrejas(resposta.erro || "Nao foi possivel carregar as igrejas.", "error");
      return;
    }

    igrejasCache = resposta.data;
    setStatusIgrejas("");
    aplicarFiltrosIgrejas();
  } catch (error) {
    console.error(error);
    setStatusIgrejas("Erro inesperado ao listar igrejas.", "error");
  }
}

btnConsultarIgreja.addEventListener("click", () => {
  aplicarFiltrosIgrejas();
});

btnLimparIgreja.addEventListener("click", () => {
  filtroIgrejaNome.value = "";
  filtroIgrejaCidade.value = "";
  filtroIgrejaStatus.value = "Todas";
  aplicarFiltrosIgrejas();
});

window.addEventListener("DOMContentLoaded", () => {
  carregarIgrejas();
});
