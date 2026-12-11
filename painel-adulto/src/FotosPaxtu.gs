/* ===== Atividades do Paxtu para o site Fotos do GEPA =====
   Lê a agenda de cada seção no Paxtu (todos os anos) e grava na aba "Atividades Paxtu".
   Uma linha por atividade, com as seções que participaram. O site de Fotos usa essa aba
   uma vez, para marcar os álbuns antigos (retroativo). */

function atividadesParaFotos() {
  var jar = paxtuSessao_();
  var h = paxtuGet_(jar, '/se%C3%A7%C3%A3o').replace(/<svg[\s\S]*?<\/svg>/g, '');
  var partes = h.split('data-section-id="'), secs = [];
  for (var k = 1; k < partes.length; k++) {
    var id = partes[k].match(/^\d+/); if (!id) continue;
    var seg = partes[k].replace(/<[^>]+>/g, ' | ').replace(/\s+/g, ' ').split('|').map(function (s) { return s.trim(); }).filter(function (s) { return s && !/^"|style=|^\d/.test(s); });
    secs.push({ id: id[0], nome: seg[0] || '' });
  }
  var ativ = {}, amostra = '', vazios = 0;
  var anoFim = new Date().getFullYear();
  for (var ano = 2015; ano <= anoFim; ano++) {
    for (var mes = 1; mes <= 12; mes++) {
      var r = req_(jar, PAXTU + '/agenda/mes-ano?year=' + ano + '&month=' + mes + '&section=' + (secs[0] || {}).id, { method: 'get', headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' } });
      var l = [];
      try { l = JSON.parse(r.getContentText()) || []; } catch (e) { vazios++; continue; }
      if (!Array.isArray(l)) l = l.data || l.events || [];
      l.forEach(function (e) {
        if (!amostra) amostra = JSON.stringify(e).slice(0, 1500);
        var chave = String(e.id || (e.date + '|' + e.name));
        if (ativ[chave]) return;
        var tg = (e.tags || []).filter(function (t) { return t && t.section_type; }).map(function (t) { return String(t.label).trim(); });
        var cat = (e.tags || []).filter(function (t) { return t && !t.section_type; }).map(function (t) { return String(t.label).trim(); });
        ativ[chave] = { id: e.id || '', ini: e.date || '', fim: e.end_date || e.date_end || '', nome: String(e.name || '').trim(), tipo: [e.type || ''].concat(cat).join(' / '), secoes: tg, local: e.local || '' };
      });
    }
  }
  var ss = SpreadsheetApp.openById('1_3rVv8n5kCGpthq_HBhPpIZWrhy3TnnjNmxbN6Q8ewY');
  var sh = ss.getSheetByName('Atividades Paxtu') || ss.insertSheet('Atividades Paxtu');
  sh.clear();
  var linhas = Object.keys(ativ).map(function (k) { var a = ativ[k]; return [a.ini, a.fim, a.nome, a.secoes.join(', '), String(a.tipo), String(a.id), a.local]; })
    .sort(function (x, y) { return String(x[0]) < String(y[0]) ? -1 : 1; });
  sh.getRange(1, 1, 1, 7).setValues([['Início', 'Fim', 'Atividade', 'Seções', 'Tipo', 'ID Paxtu', 'Local']]).setFontWeight('bold');
  if (linhas.length) sh.getRange(2, 1, linhas.length, 7).setNumberFormat('@').setValues(linhas);
  sh.getRange(1, 9).setValue('Seções lidas: ' + secs.map(function (s) { return s.nome; }).join(', '));
  sh.getRange(2, 9).setValue('Amostra: ' + amostra);
  sh.getRange(3, 9).setValue('Lido em ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm'));
  return linhas.length + ' atividades';
}

/* E-mails Escoteiros do Brasil dos jovens, para a entrada no site de Fotos.
   Abre o cadastro de cada jovem no Paxtu e guarda só registro e e-mail na aba oculta "E-mails Jovens".
   Dado de menor: a aba fica oculta e protegida, e o e-mail não aparece em nenhuma tela. */
function emailsJovens() {
  var ss = SpreadsheetApp.getActive(), jv = ss.getSheetByName('Jovens');
  var v = jv.getDataRange().getDisplayValues(), h = -1;
  for (var i = 0; i < Math.min(10, v.length); i++) if (String(v[i][0]).trim() === 'Reg') { h = i; break; }
  if (h < 0) throw new Error('Cabeçalho da aba Jovens não encontrado.');
  var iSaiu = v[h].indexOf('Saiu do grupo?');
  var regs = v.slice(h + 1).filter(function (r) { return r[0] && !(iSaiu >= 0 && /^s/i.test(r[iSaiu])); }).map(function (r) { return String(r[0]).trim(); });
  var jar = paxtuSessao_(), tk = pxToken_(jar), ck = cookieHeader_(jar, hostDe_(PAXTU + '/'));
  var hd = { 'Cookie': ck, 'User-Agent': 'Mozilla/5.0 PainelEscoteiro', 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' };
  var cods = [], emails = [];
  for (var a = 0; a < regs.length; a += 15) {
    UrlFetchApp.fetchAll(regs.slice(a, a + 15).map(function (r) { return { url: PAXTU + '/associado/associado/lista/carregar?registration=' + encodeURIComponent(r) + '&status=S&page=1', headers: hd, muteHttpExceptions: true, followRedirects: false }; }))
      .forEach(function (resp) { var m = ''; try { m = (JSON.parse(resp.getContentText()).html || '').match(/data-bs-associate="(\d+)"/); } catch (e) {} cods.push(m ? m[1] : ''); });
  }
  for (var b = 0; b < regs.length; b += 15) {
    var reqs = [];
    for (var k = b; k < Math.min(b + 15, regs.length); k++) if (cods[k]) reqs.push({ k: k, r: { url: PAXTU + '/associado/perfil', method: 'post', payload: { associate_code: cods[k], _token: tk }, headers: { 'Cookie': ck, 'User-Agent': 'Mozilla/5.0 PainelEscoteiro' }, muteHttpExceptions: true, followRedirects: false } });
    var res = reqs.length ? UrlFetchApp.fetchAll(reqs.map(function (x) { return x.r; })) : [];
    reqs.forEach(function (x, q) { emails[x.k] = String(pxCampo_(res[q].getContentText(), 'org-email') || '').trim().toLowerCase(); });
  }
  var linhas = regs.map(function (r, k) { return [r, /@escoteiros\.org\.br$/.test(emails[k] || '') ? emails[k] : '']; });
  var sh = ss.getSheetByName('E-mails Jovens') || ss.insertSheet('E-mails Jovens');
  sh.clear();
  sh.getRange(1, 1, 1, 2).setValues([['Reg', 'E-mail Escoteiros do Brasil']]).setFontWeight('bold');
  if (linhas.length) sh.getRange(2, 1, linhas.length, 2).setValues(linhas);
  sh.hideSheet();
  var pr = sh.protect().setDescription('E-mails dos jovens: só a dona do painel edita');
  pr.removeEditors(pr.getEditors()); pr.addEditor(Session.getEffectiveUser());
  var msg = ('E-mails Jovens: ' + linhas.length + ' jovens, ' + linhas.filter(function (l) { return l[1]; }).length + ' com e-mail @escoteiros.org.br');
  console.log(msg);
  try { ss.toast(msg, 'Site de Fotos', 10); } catch (e) {}
}


/* Roda a emailsJovens sozinha toda 2a feira de madrugada. Rodar uma vez para instalar. */
function agendarEmailsJovens() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'emailsJovens') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('emailsJovens').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(4).create();
  console.log('Agendado: emailsJovens toda segunda-feira, por volta das 4h');
}
