/* ===== Caça ao Tesouro: servidor do painel =====
   Abas da planilha: Acesso (e-mails liberados), Caças (caças salvas), Registro (caças aplicadas, por seção e nível).
   A chave do Gemini (opcional) fica nas propriedades do script, nunca na planilha:
   no editor, Configurações do projeto › Propriedades do script › GEMINI_KEY (ou pelo menu da planilha, se o script estiver ligado a ela). */

var TZ_ = 'America/Sao_Paulo';
var MODELOS_GEMINI_ = ['gemini-flash-latest', 'gemini-2.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];

function planilha_() { return CONFIG.PLANILHA_ID ? SpreadsheetApp.openById(CONFIG.PLANILHA_ID) : SpreadsheetApp.getActive(); }
function aba_(nome, cab) {
  var ss = planilha_(), sh = ss.getSheetByName(nome);
  if (!sh) { sh = ss.insertSheet(nome); if (cab) sh.appendRow(cab).getRange(1, 1, 1, cab.length).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function dono_() { try { return (planilha_().getOwner() || { getEmail: function () { return ''; } }).getEmail().toLowerCase(); } catch (e) { return ''; } }

/* Acesso: quem está na aba Acesso, mais a dona da planilha e quem edita o script */
function exigir_() {
  var email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!email) throw new Error('Entre com a sua conta Google para usar o painel.');
  if (email === (Session.getEffectiveUser().getEmail() || '').toLowerCase() || email === dono_()) return email;
  var v = aba_('Acesso', ['E-mail', 'Nome', 'Função']).getDataRange().getValues().slice(1);
  if (v.some(function (r) { return String(r[0]).trim().toLowerCase() === email; })) return email;
  throw new Error('Acesso não autorizado. Peça à chefia responsável para incluir o seu e-mail na aba Acesso.');
}

function doGet() {
  var t = HtmlService.createTemplateFromFile('Painel');
  t.grupo = CONFIG.NOME_CURTO;
  return t.evaluate().setTitle('Caça ao Tesouro · ' + CONFIG.NOME_CURTO).addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/* Dados iniciais da tela */
function getInicio() {
  var email = exigir_();
  var niveis = {}; Object.keys(NIVEIS_).forEach(function (r) { niveis[r] = {}; Object.keys(NIVEIS_[r]).forEach(function (n) { var x = NIVEIS_[r][n]; niveis[r][n] = { nome: x.nome, estacoes: x.estacoes, tempo: x.tempo }; }); });
  return { email: email, grupo: CONFIG.NOME_GRUPO, curto: CONFIG.NOME_CURTO, cidade: CONFIG.CIDADE, secoes: CONFIG.SECOES, ramos: RAMOS_, niveis: niveis,
           ia: !!PropertiesService.getScriptProperties().getProperty('GEMINI_KEY'), progresso: progresso_(), salvas: listarCacas_() };
}

/* Gera a caça (biblioteca fixa) e, se pedido, a história e as charadas com a IA */
function gerarCaca(p) {
  exigir_(); p = p || {};
  var ramos = (p.ramos && p.ramos.length ? p.ramos : [p.ramo || 'escoteiro']).filter(function (r, i, a) { return RAMOS_[r] && a.indexOf(r) === i; });
  var ordem = Object.keys(RAMOS_); ramos.sort(function (a, b) { return ordem.indexOf(a) - ordem.indexOf(b); });
  var partes = ramos.map(function (r) {
    var q = JSON.parse(JSON.stringify(p)); q.ramo = r; q.secao = (p.secoesPorRamo || {})[r] || p.secao || '';
    var c = montarCaca_(q);
    if (p.usarIA) { try { aplicarIA_(c); } catch (e) { c.avisos.push('A IA não respondeu (' + String(e.message || e).slice(0, 120) + '). A caça foi gerada sem a história.'); } }
    return c;
  });
  if (partes.length === 1) return partes[0];
  // atividade conjunta: mesmo percurso, um conjunto de cartões por ramo
  var mat = {}, seg = {}, av = {};
  partes.forEach(function (c) { c.materiais.forEach(function (m) { mat[m] = 1; }); c.seguranca.forEach(function (m) { seg[m] = 1; }); c.avisos.forEach(function (m) { av[m] = 1; }); });
  var b = partes[0];
  return { conjunta: true, seed: b.seed, ramos: ramos, ramoNome: partes.map(function (c) { return c.ramoNome; }).join(' + '), nivel: b.nivel,
    tema: b.tema, palavra: b.palavra, data: b.data, foraDaSede: b.foraDaSede, locais: b.locais, tesouro: b.tesouro,
    secao: partes.map(function (c) { return c.secao; }).filter(String).join(' + '), secoes: partes.map(function (c) { return c.secao; }),
    historia: b.historia || '', final: b.final || '', partes: partes,
    materiais: Object.keys(mat), seguranca: Object.keys(seg).concat(['Atividade conjunta: combinar antes qual adulto acompanha cada ramo e um ponto de encontro único para todos.']), avisos: Object.keys(av) };
}

function aplicarIA_(c) {
  var key = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  if (!key) throw new Error('chave do Gemini não configurada');
  var sistema = 'Você escreve atividades escoteiras para o ' + c.ramoNome + ' (' + RAMOS_[c.ramo].idade + ') dos Escoteiros do Brasil. ' +
    'Linguagem adequada à idade, acolhedora, sem violência, sem medo, sem marcas nem personagens de filmes ou desenhos. Não use emojis nem travessão. ' +
    'Responda SOMENTE com JSON válido no formato {"historia":"...","falas":["..."],"charadas":{"N":"..."},"final":"..."}.';
  var pedido = 'Tema: ' + (c.tema || 'livre, escolha um tema de aventura ao ar livre') + '. Estilo do ramo: ' + c.estilo + '\n' +
    'Escreva: "historia" (introdução lida pela chefia, até 6 frases); "falas" (uma frase curta de história para o cartão de cada estação, ' + c.estacoes.length + ' frases, na ordem); ' +
    '"charadas" (só para as estações do tipo charada, chave = número da estação; a resposta da charada é o lugar indicado, sem escrever o nome dele); "final" (frase da chegada ao tesouro).\n' +
    'Estações: ' + c.estacoes.map(function (e) { return e.n + ') tipo ' + e.tipo + ', próximo lugar: ' + e.proximo; }).join('; ') + '. Tesouro em: ' + c.tesouro.local + '.';
  var corpo = { systemInstruction: { parts: [{ text: sistema }] }, contents: [{ role: 'user', parts: [{ text: pedido }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 4096, responseMimeType: 'application/json' } };
  var txt = '', erro = '';
  for (var k = 0; k < MODELOS_GEMINI_.length && !txt; k++) {
    var r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + MODELOS_GEMINI_[k] + ':generateContent',
      { method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': key }, payload: JSON.stringify(corpo), muteHttpExceptions: true });
    var cod = r.getResponseCode(), j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
    if (cod === 200) txt = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(function (p) { return p.text || ''; }).join('');
    else { erro = cod + ' ' + ((j.error || {}).message || ''); if (cod === 400 || cod === 401 || cod === 403) break; }
  }
  if (!txt) throw new Error(erro || 'sem resposta');
  var o = JSON.parse(txt.replace(/^```json|```$/g, '').trim());
  c.historia = String(o.historia || '');
  c.final = String(o.final || '');
  c.estacoes.forEach(function (e, i) {
    if (o.falas && o.falas[i]) e.fala = String(o.falas[i]);
    var ch = o.charadas && (o.charadas[e.n] || o.charadas[String(e.n)]);
    if (e.tipo === 'charada' && ch) { e.cartao.texto = String(ch); e.cartao.charada = false; e.chefia = 'Charada escrita pela IA: confira se faz sentido para o lugar.'; }
  });
}

/* Busca um endereço no OpenStreetMap (Nominatim) para centralizar o mapa */
function buscarLugar(q) {
  exigir_();
  var r = UrlFetchApp.fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=br&q=' + encodeURIComponent(String(q || '').slice(0, 200)),
    { headers: { 'User-Agent': 'CacaAoTesouro-Escoteiros (Apps Script)' }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('A busca de endereço não respondeu agora.');
  return JSON.parse(r.getContentText()).map(function (x) { return { nome: x.display_name, lat: +x.lat, lon: +x.lon }; });
}

/* Caças salvas */
function salvarCaca(c, titulo) {
  var email = exigir_(), sh = aba_('Caças', ['Data', 'Quem', 'Título', 'Seção', 'Ramo', 'Nível', 'Dados']);
  var json = JSON.stringify(c); if (json.length > 49000) throw new Error('Caça grande demais para salvar.');
  sh.appendRow([Utilities.formatDate(new Date(), TZ_, 'dd/MM/yyyy HH:mm'), email, String(titulo || c.tema || 'Caça').slice(0, 120), c.secao || '', c.ramoNome, c.nivel, json]);
  return listarCacas_();
}
function listarCacas_() {
  var sh = planilha_().getSheetByName('Caças'); if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 6).getDisplayValues().map(function (r, i) { return { linha: i + 2, data: r[0], quem: r[1], titulo: r[2], secao: r[3], ramo: r[4], nivel: r[5] }; }).reverse().slice(0, 50);
}
function abrirCaca(linha) {
  exigir_(); var sh = aba_('Caças'); linha = +linha;
  if (!(linha >= 2 && linha <= sh.getLastRow())) throw new Error('Caça não encontrada.');
  return JSON.parse(sh.getRange(linha, 7).getValue());
}

/* Registro de caças aplicadas: alimenta o "próximo nível sugerido" de cada seção */
function registrarAplicacao(d) {
  var email = exigir_(), sh = aba_('Registro', ['Data da atividade', 'Seção', 'Ramo', 'Nível', 'Tema', 'Como foi', 'Quem registrou', 'Registrado em']);
  var itens = d && d.itens ? d.itens : [d];
  if (!itens.length || itens.some(function (x) { return !x || !x.secao || !x.ramo || !x.nivel; })) throw new Error('Informe seção, ramo e nível.');
  itens.forEach(function (x) {
    sh.appendRow([d.data || x.data || '', x.secao, RAMOS_[x.ramo] ? RAMOS_[x.ramo].nome : x.ramo, +x.nivel, d.tema || x.tema || '', d.avaliacao || x.avaliacao || '', email, Utilities.formatDate(new Date(), TZ_, 'dd/MM/yyyy HH:mm')]);
  });
  return progresso_();
}
function progresso_() {
  var sh = planilha_().getSheetByName('Registro'), feito = {};
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 6).getDisplayValues().forEach(function (r) {
    var k = r[1]; if (!feito[k]) feito[k] = { max: 0, vezes: 0, ultima: '' };
    feito[k].max = Math.max(feito[k].max, +r[3] || 0); feito[k].vezes++; feito[k].ultima = r[0];
  });
  return CONFIG.SECOES.map(function (s) {
    var f = feito[s[0]] || { max: 0, vezes: 0, ultima: '' };
    return { secao: s[0], ramo: s[1], maxNivel: f.max, vezes: f.vezes, ultima: f.ultima, sugerido: Math.min(3, f.max + 1) };
  });
}

/* ---------- instalação e menu da planilha ---------- */
function instalarCaca() {
  aba_('Acesso', ['E-mail', 'Nome', 'Função']);
  aba_('Caças', ['Data', 'Quem', 'Título', 'Seção', 'Ramo', 'Nível', 'Dados']);
  aba_('Registro', ['Data da atividade', 'Seção', 'Ramo', 'Nível', 'Tema', 'Como foi', 'Quem registrou', 'Registrado em']);
  Logger.log('Abas prontas. Inclua os e-mails da chefia na aba Acesso e publique como app da Web.');
}
function onOpen() {
  try { SpreadsheetApp.getUi().createMenu('Caça ao Tesouro').addItem('Configurar chave do Gemini (opcional)', 'configurarGemini').addItem('Criar abas', 'instalarCaca').addToUi(); } catch (e) {}
}
function configurarGemini() {
  var ui = SpreadsheetApp.getUi(), r = ui.prompt('Chave do Gemini', 'Cole a chave de API criada no Google AI Studio (aistudio.google.com). Ela fica guardada no script, não na planilha.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var k = r.getResponseText().trim(); if (!k) return;
  PropertiesService.getScriptProperties().setProperty('GEMINI_KEY', k);
  ui.alert('Chave guardada.');
}
