/* ===== Painel das Seções: progressão do Programa Educativo atualizado (Lobinho a Pioneiro) =====
   coletarSecoes(): lê do Paxtu, seção por seção, os 18 blocos de cada jovem (blocos 15 a 32 no Paxtu),
   com atividades fixas e variáveis, e a frequência pelo relatório de atividades. Grava nas abas
   "Seções · Jovens", "Seções · Blocos" e "Seções · Itens". Divide o trabalho em várias execuções
   (cada uma até 4 min e meio) e agenda a continuação sozinha.
   Página: ?p=secoes no link do painel. Só entra quem tem acesso ao painel; o chefe vê as seções
   em que aparece como escotista no Paxtu; dona do painel, diretoria e APF veem todas. */

var SEC_RAMOS = {
  'Lobinho': { ini: 6.5, fim: 11, etapas: [['Pata-Tenra', 0], ['Saltador', 4], ['Rastreador', 8], ['Caçador', 13]] },
  'Escoteiro': { ini: 11, fim: 15, etapas: [['Pistas', 0], ['Trilha', 4], ['Rumo', 8], ['Travessia', 13]] },
  'Sênior': { ini: 15, fim: 18, etapas: [['Escalada', 0], ['Conquista', 6], ['Azimute', 12]] },
  'Pioneiro': { ini: 18, fim: 21, etapas: [['Descoberta', 0], ['Destino', 6], ['Horizonte', 12]] },
  'Filhotes': { ini: 5, fim: 6.5, etapas: [] }
};
/* Ninhadas: progressão, presença, atividades e financeiro ficam no Painel das Ninhadas, aberto por dentro desta página */
var SEC_URL_NINHADAS = 'https://script.google.com/a/macros/escoteiros.org.br/s/AKfycbwzGauJGiYqW-WtKePZVQVoan5N9dyuq1OESEgVGsSYzcd3y5q3un2O7XYPexo_CnOc3w/exec';
var SEC_EIXO = { 15: 'Habilidades para a vida', 16: 'Habilidades para a vida', 17: 'Habilidades para a vida', 18: 'Habilidades para a vida',
  19: 'Meio Ambiente', 20: 'Meio Ambiente', 21: 'Meio Ambiente', 22: 'Meio Ambiente',
  23: 'Paz e Desenvolvimento', 24: 'Paz e Desenvolvimento', 25: 'Paz e Desenvolvimento', 26: 'Paz e Desenvolvimento', 27: 'Paz e Desenvolvimento',
  28: 'Saúde e bem-estar', 29: 'Saúde e bem-estar', 30: 'Saúde e bem-estar', 31: 'Saúde e bem-estar', 32: 'Saúde e bem-estar' };
var SEC_ABAS = {
  jovens: ['Seções · Jovens', ['Seção', 'Ramo', 'Código Paxtu', 'Nome', 'Patrulha / Matilha', 'Nascimento', 'Presenças (12 meses)', 'Atividades da seção (12 meses)', 'Frequência %', 'Atualizado em']],
  blocos: ['Seções · Blocos', ['Seção', 'Código Paxtu', 'Bloco', 'Nome do bloco', 'Fixas feitas', 'Fixas', 'Variáveis feitas', 'Variáveis exigidas', 'Concluído', 'Itens marcados']],
  itens: ['Seções · Itens', ['Ramo', 'Bloco', 'Nome do bloco', 'Item', 'Tipo', 'Texto', 'Variáveis exigidas']]
};

function secAba_(k) {
  var ss = SpreadsheetApp.getActive(), d = SEC_ABAS[k], sh = ss.getSheetByName(d[0]);
  if (!sh) { sh = ss.insertSheet(d[0]); sh.getRange(1, 1, 1, d[1].length).setValues([d[1]]).setFontWeight('bold').setBackground('#00853e').setFontColor('#ffffff'); sh.setFrozenRows(1); }
  return sh;
}

function secTexto_(h) { return secDecode_(String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim(); }
function secDecode_(s) {
  return String(s).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(+n); })
    .replace(/&([aeiouAEIOU])(acute|grave|circ|tilde|uml);/g, function (m, l, t) { return (l + ({ acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', uml: '\u0308' })[t]).normalize('NFC'); })
    .replace(/&ccedil;/g, 'ç').replace(/&Ccedil;/g, 'Ç').replace(/&ntilde;/g, 'ñ');
}
function secNorm_(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }

/* Lê um bloco (HTML do modal do Paxtu): fixas, variáveis, mínimo e marcados */
function secLerBloco_(h) {
  var nome = secTexto_((h.match(/id="axisBlocksModalLabel"[^>]*>([\s\S]*?)<\/h4>/) || [])[1]);
  var fimArea = [h.indexOf('collapse-specialty-badges'), h.indexOf('div-additional-actions')].filter(function (x) { return x > 0; });
  if (fimArea.length) h = h.slice(0, Math.min.apply(null, fimArea));
  var corte = h.search(/Atividades\s+Vari/i); if (corte < 0) corte = h.length;
  var minimo = +((h.slice(corte).match(/Realizar\s*(?:<[^>]+>\s*)*(\d+)/) || [])[1] || 0);
  var re = /<input[^>]*type="checkbox"[^>]*>/g, inp, itens = [];
  while ((inp = re.exec(h))) {
    var t = inp[0], v = (t.match(/value="([^"]*)"/) || [])[1], idc = (t.match(/id="([^"]*)"/) || [])[1];
    if (!v || !/^\d+$/.test(v) || v === '0') continue;
    var lab = idc ? h.slice(inp.index).match(new RegExp('<label[^>]*for="' + idc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"[^>]*>([\\s\\S]*?)</label>')) : null;
    itens.push({ id: v, tipo: inp.index < corte ? 'Fixa' : 'Variável', texto: secTexto_(lab ? lab[1] : ''), feito: /\schecked/.test(t) });
  }
  return { nome: nome, minimo: minimo, itens: itens };
}

/* Rotina: lê as seções (nas Ninhadas, só jovens, registro e frequência), uma de cada vez, continuando de onde parou */
function coletarSecoes() {
  var p = PropertiesService.getScriptProperties(), ini = Date.now();
  apagarTriggers_('coletarSecoes');
  var jar = paxtuSessao_(), tk = pxToken_(jar);
  var fila = JSON.parse(p.getProperty('SEC_FILA') || 'null'), MS = secMapa_(jar, tk), mapa = MS.mapa, freq = secFrequencia_(jar, tk);
  if (!fila || !fila.length) {
    fila = MS.fila;
    ['jovens', 'blocos'].forEach(function (k) { var sh = secAba_(k); if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent(); });
    p.setProperty('SEC_FILA', JSON.stringify(fila)); p.setProperty('SEC_FEITOS', '[]');
  }
  var feitos = JSON.parse(p.getProperty('SEC_FEITOS') || '[]');
  var nasc = secNascimentos_(), catalogo = secCatalogo_(), ck = cookieHeader_(jar, hostDe_(PAXTU + '/'));
  var hd = { 'Cookie': ck, 'User-Agent': 'Mozilla/5.0 PainelEscoteiro', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': tk, 'Accept': 'application/json, text/html' };
  while (fila.length) {
    var sec = fila[0], ramo = ramoDaSecao_(sec);
    var cods = Object.keys(mapa).filter(function (c) { return mapa[c].secao === sec && feitos.indexOf(c) < 0; });
    var jovens = [], blocos = [];
    for (var i = 0; i < cods.length; i++) {
      if (Date.now() - ini > 270000) break;
      var cod = cods[i];
      var reqs = []; if (ramo !== 'Filhotes') for (var b = 15; b <= 32; b++) reqs.push({ url: PAXTU + '/associado/modal-eixo?id=' + b + '&type=block&associateId=' + cod, headers: hd, muteHttpExceptions: true, followRedirects: false });
      reqs.push({ url: PAXTU + '/associado/perfil', method: 'post', payload: { associate_code: cod, _token: tk }, headers: { 'Cookie': ck, 'User-Agent': 'Mozilla/5.0 PainelEscoteiro' }, muteHttpExceptions: true, followRedirects: false });
      var res = UrlFetchApp.fetchAll(reqs), perf = res.pop().getContentText();
      mapa[cod].nome = pxCampo_(perf, 'associate-name') || mapa[cod].nome;
      res.forEach(function (r, k) {
        var bid = 15 + k, h = ''; try { h = JSON.parse(r.getContentText()).html || ''; } catch (e) { return; }
        var bl = secLerBloco_(h); if (!bl.itens.length) return;
        var fx = bl.itens.filter(function (x) { return x.tipo === 'Fixa'; }), vr = bl.itens.filter(function (x) { return x.tipo === 'Variável'; });
        var ff = fx.filter(function (x) { return x.feito; }).length, vf = vr.filter(function (x) { return x.feito; }).length;
        var concl = ff === fx.length && vf >= Math.min(bl.minimo, vr.length) ? 'Sim' : 'Não';
        blocos.push([sec, cod, bid, bl.nome, ff, fx.length, vf, bl.minimo, concl, bl.itens.filter(function (x) { return x.feito; }).map(function (x) { return x.id; }).join(',')]);
        if (!catalogo[ramo + '|' + bid]) { catalogo[ramo + '|' + bid] = 1; secAba_('itens').getRange(secAba_('itens').getLastRow() + 1, 1, bl.itens.length, 7).setValues(bl.itens.map(function (x) { return [ramo, bid, bl.nome, x.id, x.tipo, x.texto, bl.minimo]; })); }
      });
      var m = mapa[cod], nm = m.nome || '', f = freq[secNorm_(sec) + '|' + secNorm_(nm)] || null;
      jovens.push([sec, ramo, cod, nm, m.equipe || '', nasc[secNorm_(nm)] || '', f ? f.p : '', f ? f.t : '', f && f.t ? Math.round(f.p / f.t * 100) : '', new Date()]);
      feitos.push(cod);
    }
    if (jovens.length) { var sj = secAba_('jovens'); sj.getRange(sj.getLastRow() + 1, 1, jovens.length, jovens[0].length).setValues(jovens); }
    if (blocos.length) { var sb = secAba_('blocos'); sb.getRange(sb.getLastRow() + 1, 1, blocos.length, blocos[0].length).setValues(blocos); }
    p.setProperty('SEC_FEITOS', JSON.stringify(feitos));
    if (Object.keys(mapa).some(function (c) { return mapa[c].secao === sec && feitos.indexOf(c) < 0; })) break;
    fila.shift(); p.setProperty('SEC_FILA', JSON.stringify(fila));
  }
  if (fila.length) { ScriptApp.newTrigger('coletarSecoes').timeBased().after(60 * 1000).create(); console.log('Seções: continua em 1 minuto. Faltam: ' + fila.join(', ')); }
  else { p.deleteProperty('SEC_FILA'); p.deleteProperty('SEC_FEITOS'); p.setProperty('SEC_FIM', String(Date.now())); CacheService.getScriptCache().remove('sec_dados'); console.log('Seções: coleta concluída'); }
}

/* Jovens de cada seção (equipes ativas), com nome, Ninhadas incluídas */
function secMapa_(jar, tk) {
  var MS = pxMapaSecoes_(jar, tk), mapa = {}, fila = [];
  var hd = { 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': tk, 'Accept': 'application/json, text/html' };
  MS.secs.forEach(function (s) {
    var ramo = ramoDaSecao_(s.nome); if (!ramo) return;
    var d = seguir_(jar, PAXTU + '/se%C3%A7%C3%A3o/detalhes', { method: 'post', payload: { _token: tk, id: s.id } }).r.getContentText();
    var times = (d.match(/data-team-id="?(\d+)/g) || []).map(function (x) { return x.match(/\d+/)[0]; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var n = 0;
    times.forEach(function (t) {
      try {
        var j = JSON.parse(req_(jar, PAXTU + '/se%C3%A7%C3%A3o/equipe', { method: 'post', payload: { _token: tk, team_id: t }, headers: hd }).getContentText());
        if (j.team && j.team.fl_ativa === 'N') return;
        (j.members || []).forEach(function (m) { mapa[String(m.cd_associado)] = { secao: s.nome, equipe: (j.team || {}).nm_equipe || '', nome: m.nm_associado || '' }; n++; });
      } catch (e) { console.log('Equipe ' + t + ': ' + e.message); }
    });
    console.log(s.nome + ': ' + times.length + ' equipes, ' + n + ' jovens');
    if (n) fila.push(s.nome);
  });
  return { mapa: mapa, fila: fila };
}

function secCatalogo_() {
  var sh = secAba_('itens'), c = {};
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) { c[r[0] + '|' + r[1]] = 1; });
  return c;
}

/* Nascimento pela aba Jovens (pelo nome) */
function secNascimentos_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('Jovens'), o = {}; if (!sh || sh.getLastRow() < 4) return o;
  sh.getRange(4, 1, sh.getLastRow() - 3, 6).getValues().forEach(function (r) { if (r[1] && r[5] instanceof Date) o[secNorm_(r[1])] = r[5]; });
  return o;
}

/* Frequência dos últimos 12 meses: relatório de atividades do Paxtu (participantes por atividade) */
function secFrequencia_(jar, tk) {
  var r = req_(jar, PAXTU + '/relatorios/consulta', { method: 'post', payload: 'reportType=atividades&filters=' + encodeURIComponent('Seção') + '&filters=Participantes&status=S&year%5B%5D=' + new Date().getFullYear(),
    headers: { 'X-CSRF-TOKEN': tk, 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' } });
  var l = []; try { l = JSON.parse(r.getContentText()).retorno || []; } catch (e) { return {}; }
  var desde = new Date(Date.now() - 365 * 864e5), hoje = new Date(), porSec = {}, out = {};
  l.forEach(function (a) {
    var d = new Date(String(a.Data_Inicio).slice(0, 10) + 'T12:00:00'); if (!(d >= desde && d <= hoje)) return;
    var secs = []; try { secs = JSON.parse(a.Secao || '[]'); } catch (e) { secs = [String(a.Secao || '')]; }
    var parts = []; try { parts = JSON.parse(a.Associados || '[]'); } catch (e) {}
    var nomes = parts.map(function (x) { var v = Object.keys(x).map(function (k) { return x[k]; }).filter(function (s) { return /[A-Za-zÀ-ú]{2,}\s+[A-Za-zÀ-ú]/.test(String(s)); }); return secNorm_(v[0] || ''); });
    secs.forEach(function (s) { s = String(s).trim(); (porSec[s] = porSec[s] || []).push(nomes); });
  });
  Object.keys(porSec).forEach(function (s) {
    var ativs = porSec[s];
    ativs.forEach(function (nomes) { nomes.forEach(function (n) { if (!n) return; var k = secNorm_(s) + '|' + n; out[k] = out[k] || { p: 0, t: ativs.length }; out[k].p++; }); });
  });
  return out;
}

/* ===== Página ===== */
function paginaSecoes_() {
  var ok = acessoOk_(); registrarAcesso_(ok);
  if (!ok) return HtmlService.createHtmlOutput('<div style="font-family:sans-serif;max-width:520px;margin:60px auto;text-align:center"><h2 style="color:#00853e">Painel das Seções</h2><p>Acesso não autorizado. Entre com o seu e-mail @escoteiros.org.br. Se precisar de acesso, fale com a Diretoria de Métodos Educativos do grupo.</p></div>').setTitle('Acesso não autorizado');
  return HtmlService.createHtmlOutputFromFile('SecoesPagina').setTitle('Painel das Seções - GEPA').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* Seções que o usuário pode ver */
function secPermitidas_() {
  var em = String(Session.getActiveUser().getEmail() || '').toLowerCase(), ss = SpreadsheetApp.getActive();
  if (em === String(Session.getEffectiveUser().getEmail()).toLowerCase()) return null;
  var ac = ss.getSheetByName('Acessos'), nome = '', papel = '';
  if (ac && ac.getLastRow() > 3) ac.getRange(4, 1, ac.getLastRow() - 3, 6).getDisplayValues().forEach(function (r) { if (String(r[3]).toLowerCase().trim() === em && r[4] === 'Sim') { nome = r[0]; papel = r[5]; } });
  if (/diretor|apf|administra/i.test(papel)) return null;
  var sh = ss.getSheetByName('Seções'), lista = [], n = secNorm_(nome);
  if (sh && sh.getLastRow() > 3 && n) sh.getRange(4, 1, sh.getLastRow() - 3, 6).getDisplayValues().forEach(function (r) { if (secNorm_(r[4] + '; ' + r[5]).indexOf(n) >= 0) lista.push(r[0]); });
  return lista;
}

function dadosSecoes() {
  if (!acessoOk_()) throw new Error('Acesso não autorizado');
  var perm = secPermitidas_(), ss = SpreadsheetApp.getActive();
  var ler = function (k) { var sh = ss.getSheetByName(SEC_ABAS[k][0]); return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, SEC_ABAS[k][1].length).getValues() : []; };
  var pode = function (s) { return !perm || perm.indexOf(s) >= 0; };
  var jovens = ler('jovens').filter(function (r) { return r[0] && pode(r[0]); }).map(function (r) { return { sec: r[0], ramo: r[1], cod: String(r[2]), nome: r[3], grupo: r[4], nasc: r[5] instanceof Date ? r[5].getTime() : null, pres: r[6], ativ: r[7], freq: r[8] === '' ? null : +r[8] }; });
  var cods = {}; jovens.forEach(function (j) { cods[j.cod] = 1; });
  var blocos = ler('blocos').filter(function (r) { return cods[String(r[1])]; }).map(function (r) { return [String(r[1]), +r[2], +r[4], +r[5], +r[6], +r[7], r[8] === 'Sim' ? 1 : 0, String(r[9] || '')]; });
  var ramos = {}; jovens.forEach(function (j) { ramos[j.ramo] = 1; });
  var itens = ler('itens').filter(function (r) { return ramos[r[0]]; }).map(function (r) { return [r[0], +r[1], r[2], String(r[3]), r[4], r[5], +r[6]]; });
  var fim = +PropertiesService.getScriptProperties().getProperty('SEC_FIM') || 0;
  var val = secValidades_(); jovens.forEach(function (j) { j.val = val[secNorm_(j.nome)] || null; });
  var chaves = [], secMap = {}; jovens.forEach(function (j) { var k = secChave_(j.sec); secMap[j.sec] = k; if (k && chaves.indexOf(k) < 0) chaves.push(k); });
  return { ninhadas: SEC_URL_NINHADAS, jovens: jovens, blocos: blocos, itens: itens, ramos: SEC_RAMOS, eixos: SEC_EIXO, atualizado: fim ? Utilities.formatDate(new Date(fim), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm') : '',
    chaves: secMap, verba: secVerba_(chaves), caixa: secCaixa_(chaves), abas: secAbasLer_(pode) };
}

/* Abas de cada seção: a chefia escolhe quais aparecem, a ordem e cria abas próprias (link de planilha, documento ou página do Google) */
var SEC_ABA_CFG = 'Seções · Abas';
function secAbasLer_(pode) {
  var sh = SpreadsheetApp.getActive().getSheetByName(SEC_ABA_CFG), o = {};
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
    if (!r[0] || (pode && !pode(r[0]))) return;
    try { o[r[0]] = JSON.parse(r[1]); } catch (e) {}
  });
  return o;
}
function salvarAbasSecao(sec, cfg) {
  if (!acessoOk_()) throw new Error('Acesso não autorizado');
  sec = String(sec || ''); var perm = secPermitidas_();
  if (!sec || (perm && perm.indexOf(sec) < 0)) throw new Error('Você não tem acesso a esta seção.');
  cfg = cfg || {};
  var id = function (v) { return String(v || '').replace(/[^\w-]/g, '').slice(0, 40); };
  var lista = function (l) { return (Array.isArray(l) ? l : []).slice(0, 40).map(id).filter(String); };
  var proprias = (Array.isArray(cfg.proprias) ? cfg.proprias : []).slice(0, 12).map(function (x) {
    var url = String(x && x.url || '').trim();
    if (!/^https:\/\/(docs|drive|sites|calendar|script)\.google\.com\//.test(url)) throw new Error('Use um link de planilha, documento, pasta, agenda ou página do Google.');
    return { id: id(x.id) || ('c' + Date.now()), nome: String(x.nome || 'Aba').replace(/[<>]/g, '').slice(0, 40), url: url.slice(0, 500) };
  });
  var limpo = { ordem: lista(cfg.ordem), ocultas: lista(cfg.ocultas), proprias: proprias };
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(SEC_ABA_CFG);
  if (!sh) { sh = ss.insertSheet(SEC_ABA_CFG); sh.appendRow(['Seção', 'Configuração', 'Atualizado em', 'Por']); sh.hideSheet(); }
  var v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [], linha = [sec, JSON.stringify(limpo), new Date(), Session.getActiveUser().getEmail()];
  for (var i = 0; i < v.length; i++) if (v[i][0] === sec) { sh.getRange(i + 2, 1, 1, 4).setValues([linha]); return limpo; }
  sh.appendRow(linha); return limpo;
}

/* ===== Registro, Verba CMDCA e caixa da seção ===== */
var SEC_PLAN_CMDCA = '1C6gh2KIzY7n1qwn92Cj6LJtjSQpYyyi4j0GtWXoeaaY'; // Orçamento CMDCA (abas Ramos AAAA)
var SEC_PLAN_CAIXA = '1MAg0OzqsnNhuViaI1s7oI7ZBbcdPx562t-_0lVaBU0U'; // Orçamento dos Ramos (caixa de cada seção)
var SEC_CHAVES = ['taquara', 'princesa', 'ibitipoca', 'ybyt', 'kaiow', 'peabiru', 'fidelis'];
function secChave_(nome) { var n = secNorm_(nome); for (var i = 0; i < SEC_CHAVES.length; i++) if (n.indexOf(SEC_CHAVES[i]) >= 0) return SEC_CHAVES[i]; return /alcateia/.test(n) ? 'alcateias' : ''; }
function secReais_(v) { if (typeof v === 'number') return v; var t = String(v || '').replace(/R\$|\s/g, ''); if (!t) return 0; var neg = /^-/.test(t) || /^\(/.test(t); t = t.replace(/[-()]/g, '').replace(/\./g, '').replace(',', '.'); var n = parseFloat(t) || 0; return neg ? -n : n; }

function secValidades_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('Jovens'), o = {}; if (!sh || sh.getLastRow() < 4) return o;
  var v = sh.getRange(3, 1, sh.getLastRow() - 2, Math.max(13, sh.getLastColumn())).getValues(), cab = v.shift().map(String), iv = cab.indexOf('Validade do registro'); if (iv < 0) iv = 12;
  v.forEach(function (r) { var d = r[iv]; if (r[1] && d instanceof Date) o[secNorm_(r[1])] = d.getTime(); });
  return o;
}

function secVerba_(chaves) {
  var out = {};
  try {
    var ss = SpreadsheetApp.openById(SEC_PLAN_CMDCA);
    ss.getSheets().forEach(function (sh) {
      var m = sh.getName().match(/^Ramos\s+(\d{4})$/); if (!m) return;
      var v = sh.getDataRange().getDisplayValues(), hi = -1;
      for (var i = 0; i < Math.min(8, v.length); i++) if (/m[eê]s/i.test(v[i][0])) { hi = i; break; }
      if (hi < 0) return;
      var cols = v[hi].map(secChave_);
      v.slice(hi + 1).forEach(function (r) {
        var p = String(r[0]).split('/'); if (p.length < 2) return;
        var mes = p[0].trim(), cat = p[1].trim();
        cols.forEach(function (k, c) {
          if (!k || chaves.indexOf(k) < 0) return;
          ((out[m[1]] = out[m[1]] || {})[k] = out[m[1]][k] || []).push([mes, cat, secReais_(r[c])]);
        });
      });
    });
  } catch (e) { out.erro = 'Não foi possível ler o orçamento CMDCA: ' + e.message; }
  return out;
}

function secCaixa_(chaves) {
  var out = {};
  try {
    var ss = SpreadsheetApp.openById(SEC_PLAN_CAIXA);
    ss.getSheets().forEach(function (sh) {
      var k = secChave_(sh.getName()); if (!k || (chaves.indexOf(k) < 0 && !(k === 'alcateias' && chaves.some(function (c) { return /taquara|princesa|ibitipoca/.test(c); })))) return;
      var v = sh.getRange(1, 1, sh.getLastRow(), Math.min(7, sh.getLastColumn())).getDisplayValues(), mov = [];
      v.forEach(function (r) { if (/^\d+$/.test(String(r[1]).trim()) && r[2]) mov.push([r[2], r[3], secReais_(r[4])]); });
      out[k] = { aba: sh.getName(), saldo: Math.round(mov.reduce(function (a, x) { return a + x[2]; }, 0) * 100) / 100, ultimas: mov.slice(-10).reverse() };
    });
  } catch (e) { out.erro = 'Não foi possível ler o caixa: ' + e.message; }
  return out;
}

/* ===== Lançamento no Paxtu pelo painel ===== */
function secModal_(jar, tk, bid, cod) {
  var h = JSON.parse(req_(jar, PAXTU + '/associado/modal-eixo?id=' + bid + '&type=block&associateId=' + cod, { headers: { 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': tk, 'Accept': 'application/json, text/html' } }).getContentText()).html || '';
  var cortes = { esp: h.indexOf('collapse-specialty-badges'), adic: h.indexOf('div-additional-actions') };
  var acoes = [], adic = [], re = /<input[^>]*type="checkbox"[^>]*>/g, inp;
  while ((inp = re.exec(h))) {
    if (!/\schecked/.test(inp[0])) continue;
    var v = (inp[0].match(/value="([^"]*)"/) || [])[1]; if (!v || v === '0') continue;
    var naEsp = cortes.esp > 0 && inp.index > cortes.esp && (cortes.adic < 0 || cortes.adic < cortes.esp || inp.index < cortes.adic);
    var naAdic = cortes.adic > 0 && inp.index > cortes.adic && (cortes.esp < 0 || cortes.esp < cortes.adic || inp.index < cortes.esp);
    if (naAdic) adic.push(v); else if (!naEsp) acoes.push(v);
  }
  var ramos = ((h.match(/id="fl-ramos-maiores"[^>]*value="([^"]*)"/) || h.match(/value="([^"]*)"[^>]*id="fl-ramos-maiores"/) || [])[1]) || '0';
  return { html: h, acoes: acoes, adic: adic, ramos: ramos };
}

/* Chamado pela página: marca (ou desmarca) atividades de um bloco de um jovem no Paxtu */
function lancarSecoes(cod, bid, marcar, desmarcar) {
  if (!acessoOk_()) throw new Error('Acesso não autorizado');
  cod = String(cod); bid = +bid; marcar = (marcar || []).map(String); desmarcar = (desmarcar || []).map(String);
  var ss = SpreadsheetApp.getActive(), sj = secAba_('jovens'), lj = sj.getLastRow() > 1 ? sj.getRange(2, 1, sj.getLastRow() - 1, 4).getValues() : [];
  var jv = lj.filter(function (r) { return String(r[2]) === cod; })[0];
  if (!jv) throw new Error('Jovem não encontrado no painel.');
  var perm = secPermitidas_(); if (perm && perm.indexOf(jv[0]) < 0) throw new Error('Você não tem acesso a esta seção.');
  var jar = paxtuSessao_(), tk = pxToken_(jar), m = secModal_(jar, tk, bid, cod);
  var acoes = m.acoes.filter(function (v) { return desmarcar.indexOf(v) < 0; });
  marcar.forEach(function (v) { if (acoes.indexOf(v) < 0) acoes.push(v); });
  var p = '_token=' + encodeURIComponent(tk) + '&blockId=' + bid + '&associateId=' + cod + '&ramosMaiores=' + encodeURIComponent(m.ramos);
  acoes.forEach(function (v) { p += '&actions%5B%5D=' + encodeURIComponent(v); });
  m.adic.forEach(function (v) { p += '&additionalActions%5B%5D=' + encodeURIComponent(v); });
  var r = req_(jar, PAXTU + '/associado/salvar-acoes', { method: 'post', payload: p, headers: { 'X-CSRF-TOKEN': tk, 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' } });
  if (r.getResponseCode() >= 400) throw new Error('O Paxtu recusou (' + r.getResponseCode() + ').');
  var bl = secLerBloco_(secModal_(jar, tk, bid, cod).html), feitos = bl.itens.filter(function (x) { return x.feito; }).map(function (x) { return x.id; });
  var falhou = marcar.filter(function (v) { return feitos.indexOf(v) < 0; }).concat(desmarcar.filter(function (v) { return feitos.indexOf(v) >= 0; }));
  var fx = bl.itens.filter(function (x) { return x.tipo === 'Fixa'; }), vr = bl.itens.filter(function (x) { return x.tipo === 'Variável'; });
  var ff = fx.filter(function (x) { return x.feito; }).length, vf = vr.filter(function (x) { return x.feito; }).length;
  var linha = [jv[0], cod, bid, bl.nome, ff, fx.length, vf, bl.minimo, ff === fx.length && vf >= Math.min(bl.minimo, vr.length) ? 'Sim' : 'Não', feitos.join(',')];
  var sb = secAba_('blocos'), vb = sb.getLastRow() > 1 ? sb.getRange(2, 2, sb.getLastRow() - 1, 2).getValues() : [], achou = false;
  for (var i = 0; i < vb.length; i++) if (String(vb[i][0]) === cod && +vb[i][1] === bid) { sb.getRange(i + 2, 1, 1, 10).setValues([linha]); achou = true; break; }
  if (!achou) sb.appendRow(linha);
  var log = ss.getSheetByName('Seções · Lançamentos') || ss.insertSheet('Seções · Lançamentos');
  if (log.getLastRow() === 0) log.appendRow(['Quando', 'Quem', 'Seção', 'Jovem', 'Bloco', 'Marcou', 'Desmarcou', 'Resultado']);
  log.appendRow([new Date(), Session.getActiveUser().getEmail(), jv[0], jv[3], bl.nome, marcar.join(','), desmarcar.join(','), falhou.length ? 'Não confirmou: ' + falhou.join(',') : 'Confirmado no Paxtu']);
  return { ok: !falhou.length, linha: [cod, bid, ff, fx.length, vf, bl.minimo, linha[8] === 'Sim' ? 1 : 0, feitos.join(',')], msg: falhou.length ? 'O Paxtu não confirmou parte das marcações. Confira no Paxtu.' : 'Lançado e confirmado no Paxtu.' };
}

/* Rotina diária às 3h (rodar uma vez para instalar) */
function agendarSecoes() {
  apagarTriggers_('coletarSecoesDiario');
  ScriptApp.newTrigger('coletarSecoesDiario').timeBased().everyDays(1).atHour(3).create();
}
function coletarSecoesDiario() { PropertiesService.getScriptProperties().deleteProperty('SEC_FILA'); coletarSecoes(); }
