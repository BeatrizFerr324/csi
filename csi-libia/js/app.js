const isLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const API_ENDPOINT = isLocal ? "api/orders.php" : "/api/orders";

const form = document.getElementById("joia-form");
const formModoTag = document.getElementById("form-modo-tag");
const formTitulo = document.getElementById("form-titulo");
const inputId = document.getElementById("joia-id");
const inputTipoJoia = document.getElementById("tipo_joia");
const inputMaterial = document.getElementById("material");
const inputPedra = document.getElementById("pedra");
const inputPreco = document.getElementById("preco");
const inputSolicitanteNome = document.getElementById("solicitante_nome");
const inputSolicitanteTelefone = document.getElementById("solicitante_telefone");
const inputSolicitanteEmail = document.getElementById("solicitante_email");
const btnSubmit = document.getElementById("btn-submit");
const btnCancelar = document.getElementById("btn-cancelar");
const tabelaJoias = document.getElementById("tabela-joias");
const totalPecasEl = document.getElementById("total-pecas");
const feedbackEl = document.getElementById("feedback");

let pecasCache = [];

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatarCodigo(id) {
  return `CLM-${String(id).padStart(3, "0")}`;
}

function mostrarFeedback(mensagem, tipo = "success") {
  feedbackEl.textContent = mensagem;
  feedbackEl.className = `feedback ${tipo === "error" ? "is-error" : "is-success"}`;
}

function limparFeedback() {
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
}

function atualizarContador(quantidade) {
  totalPecasEl.textContent = `${quantidade} ${quantidade === 1 ? "peça" : "peças"}`;
}

function renderizarTabela(joias) {
  tabelaJoias.innerHTML = "";

  if (!Array.isArray(joias) || joias.length === 0) {
    atualizarContador(0);
    tabelaJoias.innerHTML = `
      <tr>
        <td colspan="8" class="empty-state">Nenhuma joia ou solicitação cadastrada ainda.</td>
      </tr>
    `;
    return;
  }

  atualizarContador(joias.length);

  joias.forEach((joia) => {
    const tr = document.createElement("tr");

    const tdCod = document.createElement("td");
    tdCod.className = "col-cod";
    tdCod.textContent = formatarCodigo(joia.id);

    const tdTipo = document.createElement("td");
    tdTipo.className = "col-nome";
    tdTipo.textContent = joia.tipo_joia;

    const tdMaterial = document.createElement("td");
    tdMaterial.textContent = joia.material;

    const tdPedra = document.createElement("td");
    tdPedra.textContent = joia.pedra;

    const tdSolicitante = document.createElement("td");
    tdSolicitante.textContent = joia.solicitante_nome;

    const tdContato = document.createElement("td");
    const telSpan = document.createElement("span");
    telSpan.textContent = joia.solicitante_telefone;
    const emailSpan = document.createElement("span");
    emailSpan.className = "contato-sub";
    emailSpan.textContent = joia.solicitante_email;
    tdContato.append(telSpan, emailSpan);

    const tdPreco = document.createElement("td");
    tdPreco.className = "col-preco";
    tdPreco.textContent = formatarMoeda(joia.preco);

    const tdAcao = document.createElement("td");
    tdAcao.className = "col-acoes";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn-edit";
    btnEditar.textContent = "Alterar";
    btnEditar.addEventListener("click", () => iniciarAlteracao(joia.id));

    tdAcao.appendChild(btnEditar);
    tr.append(tdCod, tdTipo, tdMaterial, tdPedra, tdSolicitante, tdContato, tdPreco, tdAcao);
    tabelaJoias.appendChild(tr);
  });
}

async function carregarJoias() {
  try {
    const resposta = await fetch(API_ENDPOINT);
    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || "Falha ao carregar as joias.");
    }

    pecasCache = Array.isArray(dados) ? dados : [];
    renderizarTabela(pecasCache);
  } catch (erro) {
    atualizarContador(0);
    tabelaJoias.innerHTML = `
      <tr>
        <td colspan="8" class="empty-state">Não foi possível carregar o acervo.</td>
      </tr>
    `;
    mostrarFeedback(erro.message, "error");
  }
}

function iniciarAlteracao(id) {
  const joia = pecasCache.find((item) => Number(item.id) === Number(id));
  if (!joia) return;

  inputId.value = joia.id;
  inputTipoJoia.value = joia.tipo_joia;
  inputMaterial.value = joia.material;
  inputPedra.value = joia.pedra;
  inputPreco.value = joia.preco;
  inputSolicitanteNome.value = joia.solicitante_nome;
  inputSolicitanteTelefone.value = joia.solicitante_telefone;
  inputSolicitanteEmail.value = joia.solicitante_email;

  formModoTag.textContent = `MODO ALTERAÇÃO • ${formatarCodigo(joia.id)}`;
  formTitulo.textContent = `Alterar ${joia.tipo_joia}`;
  btnSubmit.textContent = "Salvar Alteração";
  btnCancelar.classList.remove("hidden");
  limparFeedback();

  window.scrollTo({ top: 0, behavior: "smooth" });
  inputTipoJoia.focus();
}

function resetarFormulario() {
  form.reset();
  inputId.value = "";
  formModoTag.textContent = "NOVO REGISTRO";
  formTitulo.textContent = "Solicitar / Cadastrar Joia";
  btnSubmit.textContent = "Inserir Solicitação";
  btnCancelar.classList.add("hidden");
}

btnCancelar.addEventListener("click", () => {
  resetarFormulario();
  limparFeedback();
});

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limparFeedback();

  const id = inputId.value.trim();
  const payload = {
    tipo_joia: inputTipoJoia.value,
    material: inputMaterial.value,
    pedra: inputPedra.value,
    preco: Number.parseFloat(inputPreco.value),
    solicitante_nome: inputSolicitanteNome.value.trim(),
    solicitante_telefone: inputSolicitanteTelefone.value.trim(),
    solicitante_email: inputSolicitanteEmail.value.trim()
  };

  if (
    !payload.tipo_joia ||
    !payload.material ||
    !payload.pedra ||
    Number.isNaN(payload.preco) ||
    payload.preco < 0 ||
    !payload.solicitante_nome ||
    !payload.solicitante_telefone ||
    !payload.solicitante_email
  ) {
    mostrarFeedback("Preencha todos os campos da joia e do solicitante corretamente.", "error");
    return;
  }

  const editando = Boolean(id);
  const url = editando ? `${API_ENDPOINT}?id=${encodeURIComponent(id)}` : API_ENDPOINT;
  const method = editando ? "PATCH" : "POST";

  btnSubmit.disabled = true;
  btnSubmit.textContent = editando ? "Salvando..." : "Inserindo...";

  try {
    const resposta = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.erro || "Erro ao salvar os dados.");
    }

    mostrarFeedback(
      editando ? "Solicitação alterada com sucesso." : "Solicitação de joia inserida com sucesso.",
      "success"
    );
    resetarFormulario();
    await carregarJoias();
  } catch (erro) {
    mostrarFeedback(erro.message, "error");
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = inputId.value ? "Salvar Alteração" : "Inserir Solicitação";
  }
});

document.addEventListener("DOMContentLoaded", carregarJoias);