// Compartilhado pelos cadastros; o dialog fica sobre todo o painel, fora do iframe.
window.exibirSucessoCadastro = function (mensagem) {
  const host = window.parent !== window ? window.parent.document : document;
  const modal = host.createElement("dialog");
  modal.className = "cadastro_sucesso_modal";
  modal.setAttribute("aria-labelledby", "cadastro_sucesso_titulo");

  const titulo = host.createElement("h2");
  titulo.id = "cadastro_sucesso_titulo";
  titulo.textContent = mensagem;

  const botao = host.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-primary";
  botao.textContent = "OK";
  botao.autofocus = true;

  // Escape e clique fora não substituem a confirmação explícita.
  modal.addEventListener("cancel", (event) => event.preventDefault());
  botao.addEventListener("click", () => {
    modal.close();
    modal.remove();
    if (window.parent !== window) {
      window.parent.postMessage({ type: "cadastro-confirmado" }, window.location.origin);
    } else {
      window.location.assign("../index.html#dashboard");
    }
  }, { once: true });

  modal.append(titulo, botao);
  host.body.appendChild(modal);
  modal.showModal();
  botao.focus();
};
