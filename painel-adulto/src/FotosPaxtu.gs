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
