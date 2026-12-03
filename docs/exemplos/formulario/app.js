"use strict";

// =====================================================================
// Formulário de triagem gerado a partir de um template openEHR.
//
// 1. Lê o "web template" do EHRbase (versão JSON do OPT).
// 2. Cria um campo por cada elemento de dados, com a definição como dica.
// 3. Constrói uma composição em formato FLAT e envia-a para o EHRbase.
// 4. Mostra o UID da composição e uma consulta AQL para a verificar.
// =====================================================================

const $ = (seletor) => document.querySelector(seletor);

// Tipos de dados openEHR que o formulário sabe desenhar
const TIPOS = new Set([
  "DV_TEXT", "DV_CODED_TEXT", "DV_ORDINAL", "DV_QUANTITY",
  "DV_COUNT", "DV_PROPORTION", "DV_BOOLEAN", "DV_DATE_TIME",
]);

// Nós preenchidos pelo Modelo de Referência ou pelo contexto (ctx/...), não pelo utilizador
const IGNORAR = new Set([
  "context", "category", "language", "territory", "composer", "encoding", "subject",
  "time", "origin", "width", "math_function", "setting", "start_time", "end_time",
  "health_care_facility", "location", "participation", "null_flavour", "feeder_audit",
]);

let webTemplate = null;
let campos = [];

// ---------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------

// Cria um elemento: el("p", { class: "x" }, "texto", outroElemento)
function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== "string") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const f of filhos.flat()) if (f !== null && f !== undefined) e.append(f);
  return e;
}

function guardarPreferencia(chave, valor) {
  try { localStorage.setItem(`triagem.${chave}`, valor); } catch { /* sem armazenamento */ }
}
function lerPreferencia(chave) {
  try { return localStorage.getItem(`triagem.${chave}`); } catch { return null; }
}

function mostrarEstado(alvo, mensagem, tipo = "") {
  alvo.textContent = mensagem;
  alvo.className = `estado ${tipo}`;
}

const baseUrl = () => $("#base-url").value.trim().replace(/\/+$/, "");
const templateId = () => $("#template-id").value.trim();

function cabecalhos(extra = {}) {
  const h = { ...extra };
  const tipo = $("#auth-tipo").value;
  if (tipo === "basic") h.Authorization = "Basic " + btoa(`${$("#auth-user").value}:${$("#auth-pass").value}`);
  if (tipo === "bearer") h.Authorization = "Bearer " + $("#auth-token").value.trim();
  return h;
}

async function pedido(url, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(url, { ...opcoes, headers: cabecalhos(opcoes.headers) });
  } catch {
    throw new Error("Sem resposta do servidor. Verifique o endereço, ou se o navegador bloqueou o pedido (CORS).");
  }
  if (!resposta.ok) {
    const texto = (await resposta.text()).slice(0, 400);
    throw new Error(`Erro ${resposta.status}${texto ? ": " + texto : ""}`);
  }
  return resposta;
}

async function consultarAql(aql) {
  const r = await pedido(`${baseUrl()}/rest/openehr/v1/query/aql`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ q: aql }),
  });
  return r.json();
}

// ---------------------------------------------------------------------
// 1. Carregar o web template
// ---------------------------------------------------------------------

async function obterWebTemplate() {
  const id = encodeURIComponent(templateId());
  // API openEHR do EHRbase: o OPT devolvido no formato "web template" (JSON)
  try {
    const r = await pedido(`${baseUrl()}/rest/openehr/v1/definition/template/adl1.4/${id}`, {
      headers: { Accept: "application/openehr.wt+json" },
    });
    return await r.json();
  } catch (erro) {
    // Versões antigas do EHRbase: endpoint ECIS
    try {
      const r = await pedido(`${baseUrl()}/rest/ecis/v1/template/${id}`, { headers: { Accept: "application/json" } });
      return await r.json();
    } catch {
      throw erro;
    }
  }
}

const idioma = () => webTemplate.defaultLanguage || "en";

function rotulo(no) {
  return no.localizedNames?.pt || no.localizedNames?.[idioma()] || no.localizedName || no.name || no.id;
}
function definicao(no) {
  return no.localizedDescriptions?.pt || no.localizedDescriptions?.[idioma()] || no.localizedDescriptions?.en || "";
}

// Caminho FLAT: ids dos nós, com ":0" nos nós que se podem repetir
const segmento = (no) => (no.max === -1 || no.max > 1 ? `${no.id}:0` : no.id);

function recolherCampos(arvore) {
  const lista = [];
  const visitar = (no, caminhoPai, grupo) => {
    if (no.inContext || IGNORAR.has(no.id)) return;
    const caminho = `${caminhoPai}/${segmento(no)}`;
    if (TIPOS.has(no.rmType) && no.inputs) {
      lista.push({ no, caminho, grupo });
      return;
    }
    for (const filho of no.children ?? []) visitar(filho, caminho, grupo);
  };
  // Cada arquétipo de topo (Blood pressure, Pulse, ...) é um grupo do formulário
  for (const topo of arvore.children ?? []) visitar(topo, arvore.id, topo);
  return lista;
}

// ---------------------------------------------------------------------
// 2. Desenhar os campos
// ---------------------------------------------------------------------

function dica(texto) {
  if (!texto) return null;
  return el("button", { type: "button", class: "dica", "aria-label": `Definição: ${texto}`, "data-dica": texto }, "i");
}

// ---------------------------------------------------------------------
// Limites (intervalos de valores) definidos no template
// ---------------------------------------------------------------------

// Lê o intervalo do template: { min, max, minOp, maxOp } ou null
function lerLimites(validacao) {
  const r = validacao?.range;
  if (!r || (r.min == null && r.max == null)) return null;
  return { min: r.min, max: r.max, minOp: r.minOp || ">=", maxOp: r.maxOp || "<=" };
}

function descreverLimites(l, unidade = "") {
  const partes = [];
  if (l.min != null) partes.push(`${l.minOp === ">" ? "maior que" : "mínimo"} ${l.min}`);
  if (l.max != null) partes.push(`${l.maxOp === "<" ? "menor que" : "máximo"} ${l.max}`);
  return partes.join(", ") + (unidade ? ` ${unidade}` : "");
}

function foraDosLimites(valor, l) {
  if (l.min != null && (l.minOp === ">" ? valor <= l.min : valor < l.min)) return true;
  if (l.max != null && (l.maxOp === "<" ? valor >= l.max : valor > l.max)) return true;
  return false;
}

// Mostra um aviso só quando o valor sai do intervalo definido no template.
// obterLimites/obterUnidade são funções, porque o intervalo pode mudar com a unidade.
function ligarLimites(campo, obterLimites, obterUnidade = () => "") {
  const aviso = el("p", { class: "aviso", id: `${campo.id}-aviso`, role: "alert", hidden: true });
  campo.setAttribute("aria-describedby", aviso.id);

  const atualizar = () => {
    const l = obterLimites();
    const texto = l ? descreverLimites(l, obterUnidade()) : "";
    if (l?.min != null) campo.min = l.min; else campo.removeAttribute("min");
    if (l?.max != null) campo.max = l.max; else campo.removeAttribute("max");

    const fora = l && campo.value !== "" && foraDosLimites(Number(campo.value), l);
    const mensagem = fora ? `Valor fora do intervalo do template (${texto}).` : "";
    campo.setCustomValidity(mensagem);
    campo.classList.toggle("fora-limite", Boolean(fora));
    aviso.textContent = fora ? `⚠ ${mensagem}` : "";
    aviso.hidden = !fora;
  };

  campo.addEventListener("input", atualizar);
  campo.addEventListener("change", atualizar);
  atualizar();
  return { elementos: [aviso], atualizar };
}

// Cria o controlo para um elemento e devolve { elemento, ler() }
function criarControlo(c, id) {
  const { no } = c;
  const obrigatorio = no.min >= 1;
  const inputs = no.inputs;

  switch (no.rmType) {
    case "DV_TEXT": {
      const campo = el("textarea", { id, rows: 2, required: obrigatorio });
      return { elemento: campo, ler: () => (campo.value.trim() ? { "": campo.value.trim() } : null) };
    }

    case "DV_CODED_TEXT":
    case "DV_ORDINAL": {
      const entrada = inputs.find((i) => i.suffix === "code") || inputs[0];
      const opcoes = entrada.list ?? [];
      const campo = el("select", { id, required: obrigatorio },
        el("option", { value: "" }, "Selecionar…"),
        opcoes.map((o) => el("option", { value: o.value }, o.localizedLabels?.pt || o.label || o.value)));
      return {
        elemento: campo,
        ler: () => {
          const o = opcoes.find((x) => x.value === campo.value);
          if (!o) return null;
          const valores = { "|code": o.value, "|value": o.label || o.value };
          if (no.rmType === "DV_ORDINAL") valores["|ordinal"] = o.ordinal;
          else valores["|terminology"] = entrada.terminology || "local";
          return valores;
        },
      };
    }

    case "DV_QUANTITY": {
      const mag = inputs.find((i) => i.suffix === "magnitude") || {};
      const unidades = inputs.find((i) => i.suffix === "unit")?.list ?? [];
      const campo = el("input", { id, type: "number", step: "any", inputmode: "decimal", required: obrigatorio });
      const unidade = unidades.length > 1
        ? el("select", { class: "unidade", "aria-label": "Unidade" },
            unidades.map((u) => el("option", { value: u.value }, u.label || u.value)))
        : el("span", { class: "unidade" }, unidades[0]?.label || unidades[0]?.value || "");
      // No web template, cada unidade pode ter o seu intervalo (p. ex. °C e °F)
      const unidadeAtual = () => unidades.find((u) => u.value === (unidade.value ?? unidades[0]?.value)) ?? unidades[0];
      const limites = ligarLimites(campo,
        () => lerLimites(unidadeAtual()?.validation) ?? lerLimites(mag.validation),
        () => unidadeAtual()?.label || unidadeAtual()?.value || "");
      if (unidade.tagName === "SELECT") unidade.addEventListener("change", limites.atualizar);
      return {
        extras: limites.elementos,
        elemento: el("div", { class: "com-unidade" }, campo, unidade),
        ler: () => {
          if (campo.value === "") return null;
          const u = unidade.tagName === "SELECT" ? unidade.value : unidades[0]?.value;
          return { "|magnitude": Number(campo.value), ...(u ? { "|unit": u } : {}) };
        },
      };
    }

    case "DV_COUNT": {
      const campo = el("input", { id, type: "number", step: 1, inputmode: "numeric", required: obrigatorio });
      const limites = ligarLimites(campo, () => lerLimites(inputs[0]?.validation));
      return {
        extras: limites.elementos,
        elemento: campo,
        ler: () => (campo.value === "" ? null : { "": parseInt(campo.value, 10) }),
      };
    }

    case "DV_PROPORTION": {
      const percentagem = (no.proportionTypes ?? []).includes("percent");
      const num = inputs.find((i) => i.suffix === "numerator") || {};
      const campo = el("input", { id, type: "number", step: "any", required: obrigatorio });
      const den = percentagem ? null : el("input", { type: "number", step: "any", "aria-label": "Denominador" });
      const limites = ligarLimites(campo, () => lerLimites(num.validation), () => (percentagem ? "%" : ""));
      return {
        extras: limites.elementos,
        elemento: el("div", { class: "com-unidade" }, campo, percentagem ? el("span", { class: "unidade" }, "%") : ["/", den]),
        ler: () => {
          if (campo.value === "") return null;
          return percentagem
            ? { "|numerator": Number(campo.value), "|denominator": 100, "|type": 2 }
            : { "|numerator": Number(campo.value), "|denominator": Number(den.value || 1), "|type": 0 };
        },
      };
    }

    case "DV_BOOLEAN": {
      const campo = el("input", { id, type: "checkbox" });
      return { elemento: campo, ler: () => (campo.checked ? { "": true } : null) };
    }

    case "DV_DATE_TIME": {
      const campo = el("input", { id, type: "datetime-local", required: obrigatorio });
      return { elemento: campo, ler: () => (campo.value ? { "": new Date(campo.value).toISOString() } : null) };
    }
  }
}

function desenharFormulario() {
  const contentor = $("#campos");
  contentor.replaceChildren();
  campos = recolherCampos(webTemplate.tree);

  if (campos.length === 0) {
    contentor.append(el("p", { class: "vazio" }, "O template não tem elementos de dados para preencher."));
    return;
  }

  let grupoAtual = null;
  let grelha = null;
  campos.forEach((c, i) => {
    if (c.grupo !== grupoAtual) {
      grupoAtual = c.grupo;
      grelha = el("div", { class: "grid" });
      contentor.append(el("fieldset", { class: "grupo" },
        el("legend", {}, rotulo(c.grupo), dica(definicao(c.grupo))),
        grelha));
    }
    const id = `campo-${i}`;
    const controlo = criarControlo(c, id);
    c.ler = controlo.ler;
    const largo = ["DV_TEXT", "DV_CODED_TEXT"].includes(c.no.rmType);
    grelha.append(el("div", { class: `campo${largo ? " span-2" : ""}` },
      el("div", { class: "rotulo" },
        el("label", { for: id }, rotulo(c.no), c.no.min >= 1 ? el("span", { class: "obrigatorio", "aria-hidden": "true" }, " *") : null),
        dica(definicao(c.no))),
      controlo.elemento,
      controlo.extras ?? []));
  });
}

// Secção com o nome do template carregado, antes do passo 2
function mostrarTituloTemplate() {
  const raiz = webTemplate.tree;
  const id = webTemplate.templateId || templateId();
  $("#template-nome").textContent = rotulo(raiz) || id;
  $("#template-codigo").textContent = id;
  $("#template-campos").textContent = `${campos.length} campos`;
  const descricao = definicao(raiz);
  $("#template-descricao").textContent = descricao;
  $("#template-descricao").hidden = !descricao;
}

async function carregarTemplate() {
  const estado = $("#estado-template");
  if (!baseUrl() || !templateId()) return mostrarEstado(estado, "Indique o endereço e o ID do template.", "erro");

  mostrarEstado(estado, "A carregar o template…");
  try {
    let wt = await obterWebTemplate();
    if (wt.webTemplate) wt = wt.webTemplate;
    if (!wt?.tree) throw new Error("A resposta não é um web template.");
    webTemplate = wt;
    desenharFormulario();
    mostrarTituloTemplate();
    $("#triagem").hidden = false;
    $("#resultado").hidden = true;
    guardarPreferencia("baseUrl", baseUrl());
    guardarPreferencia("templateId", templateId());
    mostrarEstado(estado, `Template "${wt.templateId || templateId()}" carregado: ${campos.length} campos.`, "ok");
  } catch (erro) {
    mostrarEstado(estado, erro.message, "erro");
  }
}

// ---------------------------------------------------------------------
// 3. Construir e guardar a composição
// ---------------------------------------------------------------------

function construirComposicao() {
  const comp = {
    "ctx/language": idioma(),
    "ctx/territory": "PT",
    "ctx/composer_name": $("#profissional").value.trim(), // quem fez o registo
    "ctx/time": new Date().toISOString(),               // a que horas
  };
  for (const c of campos) {
    const valores = c.ler();
    if (!valores) continue;
    for (const [sufixo, valor] of Object.entries(valores)) comp[c.caminho + sufixo] = valor;
  }
  return comp;
}

function mostrarJson(comp) {
  $("#json").textContent = JSON.stringify(comp, null, 2);
  $("#json-bloco").hidden = false;
}

// Procura o UID da composição guardada, por esta ordem:
// 1. no corpo da resposta (pedido com "Prefer: return=representation")
// 2. nos cabeçalhos ETag ou Location (o navegador pode escondê-los por CORS)
// 3. com uma consulta AQL pela composição mais recente deste doente e template
async function obterUid(resposta, ehrId) {
  try {
    const corpo = await resposta.json();
    if (corpo?.uid?.value) return corpo.uid.value;                    // formato canónico
    const chave = Object.keys(corpo ?? {}).find((k) => k.endsWith("/_uid") || k === "_uid");
    if (chave) return corpo[chave];                                   // formato FLAT
  } catch { /* corpo vazio ou não JSON */ }

  const etag = resposta.headers.get("ETag");
  if (etag) return etag.replace(/^W\//, "").replace(/"/g, "");
  const local = resposta.headers.get("Location");
  if (local) return local.split("/").pop();

  // O EHRbase exige que o caminho do ORDER BY também esteja no SELECT
  const r = await consultarAql(
    `SELECT c/uid/value, c/context/start_time/value FROM EHR e[ehr_id/value='${ehrId}'] CONTAINS COMPOSITION c ` +
    `WHERE c/archetype_details/template_id/value = '${templateId().replace(/'/g, "\\'")}' ` +
    `ORDER BY c/context/start_time/value DESC LIMIT 1`);
  return r.rows?.[0]?.[0] ?? null;
}

async function guardar(evento) {
  evento.preventDefault();
  const form = $("#triagem");
  const estado = $("#estado");
  if (!form.checkValidity()) {
    const foraLimite = form.querySelectorAll(".fora-limite").length;
    form.reportValidity();
    return mostrarEstado(estado, foraLimite
      ? `${foraLimite} valor(es) fora do intervalo definido no template. Corrija antes de guardar.`
      : "Corrija os campos assinalados.", "erro");
  }

  const ehrId = $("#ehr-id").value.trim();
  const comp = construirComposicao();
  mostrarJson(comp);
  mostrarEstado(estado, "A guardar…");

  let resposta;
  try {
    const url = `${baseUrl()}/rest/openehr/v1/ehr/${ehrId}/composition` +
      `?format=FLAT&templateId=${encodeURIComponent(templateId())}`;
    resposta = await pedido(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Prefer: "return=representation" },
      body: JSON.stringify(comp),
    });
  } catch (erro) {
    return mostrarEstado(estado, `${erro.message} Pode enviar o JSON abaixo com o curl do passo 6 da secção A.`, "erro");
  }

  // A partir daqui a composição JÁ está guardada: um erro a obter o UID não é um erro ao guardar.
  guardarPreferencia("ehrId", ehrId);
  mostrarEstado(estado, "Composição guardada.", "ok");
  let uid = null;
  try {
    uid = await obterUid(resposta, ehrId);
  } catch (erro) {
    console.warn("Composição guardada, mas não foi possível obter o UID:", erro);
  }
  mostrarResultado(ehrId, uid);
}

// ---------------------------------------------------------------------
// 4. Resultado: UID e consulta de verificação
// ---------------------------------------------------------------------

function blocoCopiavel(titulo, texto) {
  const botao = el("button", { type: "button", class: "btn btn-pequeno" }, "Copiar");
  botao.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(texto); botao.textContent = "Copiado"; }
    catch { botao.textContent = "Copie manualmente"; }
    setTimeout(() => (botao.textContent = "Copiar"), 1500);
  });
  return el("div", { class: "copiavel" },
    el("div", { class: "copiavel-topo" }, el("h3", {}, titulo), botao),
    el("pre", {}, texto));
}

function tabela(dados) {
  const colunas = (dados.columns ?? []).map((c) => c.name || c.path);
  const linhas = dados.rows ?? [];
  if (linhas.length === 0) return el("p", { class: "vazio" }, "A consulta não devolveu linhas.");
  return el("div", { class: "tabela" }, el("table", {},
    el("thead", {}, el("tr", {}, colunas.map((c) => el("th", {}, c)))),
    el("tbody", {}, linhas.map((l) => el("tr", {}, l.map((v) => el("td", {}, typeof v === "object" ? JSON.stringify(v) : String(v))))))));
}

function mostrarResultado(ehrId, uid) {
  const caixa = $("#resultado");
  caixa.replaceChildren();
  caixa.hidden = false;

  if (!uid) {
    caixa.append(el("h2", {}, "Composição guardada"),
      el("p", {}, "A composição foi guardada, mas não foi possível ler o UID da resposta. " +
        "Não volte a guardar: use as consultas do passo 7 da secção A para a encontrar."));
    return;
  }

  const aql =
`SELECT
    c/uid/value AS uid,
    c/composer/name AS profissional,
    c/context/start_time/value AS hora
FROM EHR e[ehr_id/value='${ehrId}']
    CONTAINS COMPOSITION c
WHERE c/uid/value = '${uid}'`;

  const curl = `curl -H "Accept: application/json" \\\n  "${baseUrl()}/rest/openehr/v1/ehr/${ehrId}/composition/${uid}"`;

  const saida = el("div", { class: "saida-consulta" });
  const executar = el("button", { type: "button", class: "btn btn-primario" }, "Executar consulta");
  executar.addEventListener("click", async () => {
    saida.replaceChildren(el("p", { class: "estado" }, "A consultar…"));
    try { saida.replaceChildren(tabela(await consultarAql(aql))); }
    catch (erro) { saida.replaceChildren(el("p", { class: "estado erro" }, erro.message)); }
  });

  caixa.append(
    el("h2", {}, el("span", { class: "check", "aria-hidden": "true" }, "✓"), " Composição guardada"),
    blocoCopiavel("UID da composição", uid),
    blocoCopiavel("Consulta AQL para verificar", aql),
    el("div", { class: "acoes" }, executar),
    saida,
    blocoCopiavel("Ou obter a composição completa", curl));
  caixa.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------------------------------------------------------------------
// Ligações aos botões
// ---------------------------------------------------------------------

function atualizarAuth() {
  const tipo = $("#auth-tipo").value;
  document.querySelectorAll(".auth").forEach((e) => (e.hidden = !e.classList.contains(tipo)));
}

for (const [chave, seletor] of [["baseUrl", "#base-url"], ["templateId", "#template-id"], ["ehrId", "#ehr-id"]]) {
  const valor = lerPreferencia(chave);
  if (valor) $(seletor).value = valor;
}

$("#auth-tipo").addEventListener("change", atualizarAuth);
atualizarAuth();
$("#carregar").addEventListener("click", carregarTemplate);
$("#triagem").addEventListener("submit", guardar);
$("#ver-json").addEventListener("click", () => {
  mostrarJson(construirComposicao());
  mostrarEstado($("#estado"), "JSON gerado (ainda não foi enviado).", "ok");
});
