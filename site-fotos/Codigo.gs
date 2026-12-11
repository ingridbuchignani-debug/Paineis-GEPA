/**
 * Fotos GEPA 27/SP
 * Galeria fechada de fotos do Grupo Escoteiro Padre Anchieta.
 * Login por registro escoteiro ou e-mail + código enviado por e-mail.
 * Convidados entram com código gerado pela chefia.
 * Tudo que acontece fica registrado na aba "Registro" da planilha.
 */

const RAIZ_GEPA = '1pjGMWH9UESb9ZiOAk8cK2l6ed7j0M2Vf';        // GEPA (onde fica a planilha)
const PASTA_FOTOS_GEPA = '1mkNpD36mpMEsuZFJ00jNseq_E23IngW2';  // drive-27.sp › Fotos GEPA
const PLANILHA_ADULTO = '1_3rVv8n5kCGpthq_HBhPpIZWrhy3TnnjNmxbN6Q8ewY'; // Acompanhamento_Adultos_GEPA (abas Acessos e Jovens)
const P = PropertiesService.getScriptProperties();
const C = CacheService.getScriptCache();

const ABAS = {
  'Autorizados': ['Registro', 'Nome', 'E-mail', 'Perfil', 'Situação', 'Jovem vinculado', 'Observação'],
  'Convidados': ['Código', 'Nome', 'E-mail', 'Válido até', 'Álbuns', 'Criado por', 'Criado em'],
  'Sessões': ['Token', 'Chave', 'Nome', 'Perfil', 'Válido até', 'Criado em', 'Álbuns'],
  'Aceites': ['Data', 'Chave', 'Nome', 'Perfil', 'Versão do termo'],
  'Registro': ['Data', 'Chave', 'Nome', 'Perfil', 'Ação', 'Álbum', 'Arquivo', 'Detalhe'],
  'Pedidos': ['Data', 'Chave', 'Nome', 'Tipo', 'Álbum', 'Arquivo', 'Motivo', 'Situação'],
  'Config': ['Chave', 'Valor', 'Explicação']
};

const CONFIG_PADRAO = [
  ['NOME_SITE', 'Fotos GEPA', 'Nome que aparece no topo'],
  ['EMAIL_CONTATO', '', 'E-mail que recebe pedidos de retirada e suporte'],
  ['DOWNLOAD_FAMILIAS', 'Sim', 'Sim ou Não: famílias podem baixar fotos'],
  ['DOWNLOAD_CONVIDADOS', 'Não', 'Sim ou Não: convidados podem baixar fotos'],
  ['ENVIO_FAMILIAS', 'Sim', 'Sim ou Não: famílias podem enviar fotos (vão para aprovação)'],
  ['DIAS_SESSAO', '30', 'Dias que o celular fica conectado'],
  ['VERSAO_TERMO', '1', 'Mude o número para todos aceitarem o termo de novo'],
  ['DIAS_NOVO', '8', 'Dias em que o álbum aparece como novo'],
  ['PASTAS_OCULTAS', 'Fotos Chefia', 'Pastas que não aparecem no site, separadas por vírgula'],
  ['BUSCA_ROSTO', 'Sim', 'Sim ou Não: busca por rosto (roda só no celular de quem busca)']
];

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

function doGet(e) {
  if (e && e.parameter && e.parameter.p === 'cartilha') return HtmlService.createHtmlOutputFromFile('Cartilha').setTitle('Cartilha de Boas-Vindas do GEPA').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Fotos GEPA 27/SP')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ------------------------------------------------------------------ */
/* Instalação (rodar uma vez pelo editor)                              */
/* ------------------------------------------------------------------ */

function instalar() {
  if (P.getProperty('PLANILHA')) throw new Error('Já instalado. Planilha: ' + P.getProperty('PLANILHA'));
  const fotos = DriveApp.getFolderById(PASTA_FOTOS_GEPA);
  const sis = fotos.createFolder('_Sistema do site');
  const pend = sis.createFolder('_Pendentes');
  const ret = sis.createFolder('_Retiradas');

  const ss = SpreadsheetApp.create('Fotos GEPA: controle de acesso');
  DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(RAIZ_GEPA));
  Object.keys(ABAS).forEach(function (nome, i) {
    const sh = i === 0 ? ss.getSheets()[0].setName(nome) : ss.insertSheet(nome);
    sh.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]])
      .setFontWeight('bold').setBackground('#00602f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  });
  const cf = ss.getSheetByName('Config');
  cf.getRange(2, 1, CONFIG_PADRAO.length, 3).setValues(CONFIG_PADRAO);
  cf.getRange('B3').setValue(Session.getEffectiveUser().getEmail());
  const aut = ss.getSheetByName('Autorizados');
  aut.getRange('D2:D2000').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Escotista', 'Dirigente', 'Adulto', 'Família', 'Jovem'], true).build());
  aut.getRange('E2:E2000').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Ativo', 'Desligado'], true).build());
  aut.getRange(2, 1, 1, 7).setValues([['', 'Ingrid Buchignani de Oliveira',
    Session.getEffectiveUser().getEmail(), 'Escotista', 'Ativo', '', 'Administradora']]);

  P.setProperties({ PASTA_FOTOS: fotos.getId(), PASTA_SIS: sis.getId(), PASTA_PEND: pend.getId(), PASTA_RET: ret.getId(), PLANILHA: ss.getId() });
  ScriptApp.newTrigger('aoAbrirPlanilha').forSpreadsheet(ss).onOpen().create();
  ScriptApp.newTrigger('atualizarIndice').timeBased().everyMinutes(15).create();
  atualizarIndice();
  Logger.log('Planilha: ' + ss.getUrl());
  Logger.log('Álbuns encontrados: ' + todosAlbuns_().length);
}

function aoAbrirPlanilha() {
  SpreadsheetApp.getUi().createMenu('Fotos GEPA')
    .addItem('Gerar código de convidado', 'menuConvidado')
    .addItem('Encerrar sessões de quem foi desligado', 'limparSessoes')
    .addItem('Atualizar lista de álbuns agora', 'atualizarAgora')
    .addToUi();
}

function menuConvidado() {
  const ui = SpreadsheetApp.getUi();
  const r1 = ui.prompt('Código de convidado', 'Nome do convidado:', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  const r2 = ui.prompt('Validade', 'Quantos dias o código vale? (ex.: 30)', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  const r3 = ui.prompt('Álbuns', 'Nomes dos álbuns liberados, separados por vírgula (deixe vazio para todos):', ui.ButtonSet.OK_CANCEL);
  if (r3.getSelectedButton() !== ui.Button.OK) return;
  const dias = Math.max(1, parseInt(r2.getResponseText(), 10) || 30);
  const cod = codigoAleatorio_(8);
  const val = new Date(Date.now() + dias * 864e5);
  sh_('Convidados').appendRow([cod, r1.getResponseText().trim(), '', val, r3.getResponseText().trim(),
    Session.getActiveUser().getEmail(), new Date()]);
  ui.alert('Código gerado: ' + cod + '\nVálido até ' + Utilities.formatDate(val, 'America/Sao_Paulo', 'dd/MM/yyyy'));
}

function limparSessoes() {
  const ativos = {};
  rows_('Autorizados').forEach(function (r) { if (String(r['Situação']) === 'Ativo') ativos[chaveDe_(r)] = 1; });
  const sh = sh_('Sessões');
  const v = sh.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) {
    const perfil = v[i][3];
    if (perfil !== 'Convidado' && !ativos[v[i][1]]) { C.remove('ses:' + v[i][0]); sh.deleteRow(i + 1); }
  }
}


/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

function ss_() { return SpreadsheetApp.openById(P.getProperty('PLANILHA')); }
function sh_(n) { return ss_().getSheetByName(n); }
function rows_(n) {
  const v = sh_(n).getDataRange().getValues();
  const h = v.shift();
  return v.map(function (r, i) { const o = { _l: i + 2 }; h.forEach(function (k, j) { o[k] = r[j]; }); return o; });
}
function cfg_(k) {
  let m = C.get('cfg');
  if (m) m = JSON.parse(m);
  else {
    m = {};
    rows_('Config').forEach(function (r) { m[r['Chave']] = String(r['Valor']); });
    C.put('cfg', JSON.stringify(m), 300);
  }
  return m[k] || '';
}
function sim_(k) { return /^s/i.test(cfg_(k)); }
function soDigitos_(s) { return String(s || '').replace(/\D/g, ''); }
/** Registro sem o dígito: "691989-9" e "691989" viram "691989". */
function regBase_(v) {
  const t = String(v == null ? '' : v).trim();
  if (!t) return '';
  if (t.indexOf('-') >= 0) return soDigitos_(t.split('-')[0]);
  return soDigitos_(t);
}
/** Confere o registro digitado com o guardado (aceita com ou sem o dígito). */
function mesmoReg_(digitado, guardado) {
  const g = regBase_(guardado);
  if (!g) return false;
  const d = String(digitado).trim();
  const b = regBase_(d);
  if (b === g) return true;
  return d.indexOf('-') < 0 && b.length === g.length + 1 && b.slice(0, -1) === g;
}
/** Escotistas e dirigentes podem tudo: enviar direto, criar álbuns e aprovar. */
function equipe_(perfil) { return /^(Escotista|Dirigente|Chefe)$/.test(String(perfil)); }
function chaveDe_(r) { return regBase_(r['Registro']) || String(r['E-mail']).trim().toLowerCase(); }
function codigoAleatorio_(n) {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < n; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}
function mascara_(e) {
  const p = String(e).split('@');
  return p[0].slice(0, 2) + '***@' + (p[1] || '');
}
function registrar_(s, acao, album, arquivo, detalhe) {
  try {
    sh_('Registro').appendRow([new Date(), s ? s.chave : '', s ? s.nome : '', s ? s.perfil : '', acao,
      album || '', arquivo || '', detalhe || '']);
  } catch (e) { }
}
function erro_(msg) { throw new Error(msg); }

/* ------------------------------------------------------------------ */
/* Login                                                               */
/* ------------------------------------------------------------------ */

/** Passo 1: recebe registro, e-mail ou código de convidado. */
function iniciarLogin(entrada) {
  entrada = String(entrada || '').trim();
  if (!entrada) erro_('Digite seu registro escoteiro, e-mail ou código.');

  // Convidado: código de letras e números, sem @
  if (entrada.indexOf('@') < 0 && /[A-Za-z]/.test(entrada)) {
    const cod = entrada.toUpperCase().replace(/\s/g, '');
    const g = rows_('Convidados').filter(function (r) { return String(r['Código']).toUpperCase() === cod; })[0];
    if (!g) erro_('Código não encontrado. Confira com a chefia.');
    if (g['Válido até'] && new Date(g['Válido até']) < new Date()) erro_('Este código venceu. Peça um novo à chefia.');
    const s = criarSessao_({ chave: 'conv:' + cod, nome: g['Nome'] || 'Convidado', perfil: 'Convidado',
      albuns: String(g['Álbuns'] || ''), validade: g['Válido até'] });
    registrar_(s, 'Entrou (convidado)');
    return { sessao: s.token, usuario: publico_(s) };
  }

  const lista = membrosPor_(entrada);
  if (!lista.length) erro_('Não encontramos um cadastro ativo com esse dado. Fale com a chefia da sua seção.');
  const emails = [];
  lista.forEach(function (r) {
    const e = String(r['E-mail']).trim().toLowerCase();
    if (e && emails.indexOf(e) < 0) emails.push(e);
  });
  if (!emails.length) erro_('Seu cadastro está sem e-mail. Fale com a chefia da sua seção.');
  return { opcoes: emails.map(mascara_) };
}

function membrosPor_(entrada) {
  const ehEmail = entrada.indexOf('@') >= 0;
  const alvo = ehEmail ? entrada.toLowerCase() : regBase_(entrada);
  if (!alvo) return [];
  return rows_('Autorizados').filter(function (r) {
    if (String(r['Situação']) !== 'Ativo') return false;
    if (ehEmail) return String(r['E-mail']).trim().toLowerCase() === alvo;
    return mesmoReg_(entrada, r['Registro']) || mesmoReg_(entrada, r['Jovem vinculado']);
  });
}

/** Jovem do grupo entrando com a conta @escoteiros.org.br: perfil Família (ver e baixar).
    O e-mail vem da aba oculta "E-mails Jovens" da planilha do Adulto, lida do Paxtu. */
function entrarJovem_(email) {
  let v = [];
  try { v = SpreadsheetApp.openById(PLANILHA_ADULTO).getSheetByName('E-mails Jovens').getDataRange().getValues(); } catch (e) { return null; }
  const l = v.slice(1).filter(function (r) { return String(r[1]).trim().toLowerCase() === email; })[0];
  if (!l) return null;
  const reg = regBase_(l[0]), j = jovens_()[reg];
  if (!j) return null;
  const s = criarSessao_({ chave: 'J' + reg, nome: String(j.nome || '').split(' ')[0] || 'Jovem', perfil: 'Família', albuns: '' });
  registrar_(s, 'Entrou (conta escoteiros, jovem)', '', '', mascara_(email));
  return { sessao: s.token, usuario: publico_(s) };
}

/** Entrada direta: conta @escoteiros.org.br aberta no navegador e cadastrada como Ativo. */
function entrarDireto() {
  let email = '';
  try { email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (e) { }
  if (!email || !/@escoteiros\.org\.br$/.test(email)) return null;
  const linhas = rows_('Autorizados').filter(function (r) {
    return String(r['Situação']) === 'Ativo' && String(r['E-mail']).trim().toLowerCase() === email;
  });
  if (!linhas.length) return entrarJovem_(email);
  const ordem = { 'Escotista': 4, 'Dirigente': 4, 'Chefe': 4, 'Adulto': 3, 'Jovem': 2, 'Família': 1 };
  linhas.sort(function (a, b) { return (ordem[b['Perfil']] || 0) - (ordem[a['Perfil']] || 0); });
  const r = linhas[0];
  const s = criarSessao_({ chave: chaveDe_(r), nome: String(r['Nome'] || email), perfil: String(r['Perfil'] || 'Família'), albuns: '' });
  registrar_(s, 'Entrou (conta escoteiros)', '', '', mascara_(email));
  return { sessao: s.token, usuario: publico_(s) };
}

/** Passo 2: envia o código para o e-mail escolhido. */
function enviarCodigo(entrada, indice) {
  entrada = String(entrada || '').trim();
  const lista = membrosPor_(entrada);
  const emails = [];
  lista.forEach(function (r) {
    const e = String(r['E-mail']).trim().toLowerCase();
    if (e && emails.indexOf(e) < 0) emails.push(e);
  });
  const email = emails[indice || 0];
  if (!email) erro_('Cadastro não encontrado.');
  const lim = 'lim:' + email;
  const n = parseInt(C.get(lim) || '0', 10);
  if (n >= 5) erro_('Muitos códigos pedidos. Espere 15 minutos.');
  C.put(lim, String(n + 1), 900);

  const cod = String(Math.floor(100000 + Math.random() * 900000));
  C.put('cod:' + email, JSON.stringify({ cod: cod, tent: 0 }), 600);
  MailApp.sendEmail({
    noReply: true,
    to: email,
    name: cfg_('NOME_SITE') || 'Fotos GEPA',
    subject: 'Seu código de acesso: ' + cod,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1b2a22">' +
      '<p>Olá!</p><p>Seu código para entrar nas <b>Fotos do GEPA 27/SP</b> é:</p>' +
      '<p style="font-size:30px;letter-spacing:6px;font-weight:bold;color:#00602f">' + cod + '</p>' +
      '<p>Ele vale por 10 minutos. Se não foi você que pediu, ignore este e-mail.</p>' +
      '<p style="color:#667">Grupo Escoteiro Padre Anchieta, 27/SP</p></div>'
  });
  return { enviado: mascara_(email) };
}

/** Passo 3: confere o código e abre a sessão. */
function confirmarCodigo(entrada, indice, codigo) {
  entrada = String(entrada || '').trim();
  const lista = membrosPor_(entrada);
  const emails = [];
  lista.forEach(function (r) {
    const e = String(r['E-mail']).trim().toLowerCase();
    if (e && emails.indexOf(e) < 0) emails.push(e);
  });
  const email = emails[indice || 0];
  if (!email) erro_('Cadastro não encontrado.');
  const k = 'cod:' + email;
  const salvo = C.get(k);
  if (!salvo) erro_('O código venceu. Peça um novo.');
  const o = JSON.parse(salvo);
  if (o.cod !== String(codigo || '').trim()) {
    o.tent++;
    if (o.tent >= 5) { C.remove(k); erro_('Código errado 5 vezes. Peça um novo.'); }
    C.put(k, JSON.stringify(o), 600);
    erro_('Código incorreto.');
  }
  C.remove(k);
  // Perfil mais alto entre as linhas desse e-mail
  const linhas = lista.filter(function (r) { return String(r['E-mail']).trim().toLowerCase() === email; });
  const ordem = { 'Escotista': 4, 'Dirigente': 4, 'Chefe': 4, 'Adulto': 3, 'Jovem': 2, 'Família': 1 };
  linhas.sort(function (a, b) { return (ordem[b['Perfil']] || 0) - (ordem[a['Perfil']] || 0); });
  const r = linhas[0];
  const s = criarSessao_({ chave: chaveDe_(r), nome: String(r['Nome'] || email), perfil: String(r['Perfil'] || 'Família'), albuns: '' });
  registrar_(s, 'Entrou', '', '', mascara_(email));
  return { sessao: s.token, usuario: publico_(s) };
}

function criarSessao_(o) {
  const dias = parseInt(cfg_('DIAS_SESSAO'), 10) || 30;
  let val = new Date(Date.now() + dias * 864e5);
  if (o.validade && new Date(o.validade) < val) val = new Date(o.validade);
  const token = Utilities.getUuid().replace(/-/g, '') + codigoAleatorio_(12);
  sh_('Sessões').appendRow([token, o.chave, o.nome, o.perfil, val, new Date(), o.albuns || '']);
  const s = { token: token, chave: o.chave, nome: o.nome, perfil: o.perfil, validade: val.getTime(), albuns: o.albuns || '' };
  C.put('ses:' + token, JSON.stringify(s), 1800);
  return s;
}

function sessao_(token) {
  if (!token) erro_('SESSAO');
  let s = C.get('ses:' + token);
  if (s) s = JSON.parse(s);
  else {
    const r = rows_('Sessões').filter(function (x) { return x['Token'] === token; })[0];
    if (!r) erro_('SESSAO');
    s = { token: token, chave: String(r['Chave']), nome: String(r['Nome']), perfil: String(r['Perfil']),
      validade: new Date(r['Válido até']).getTime(), albuns: String(r['Álbuns'] || '') };
    if (/^J\d/.test(s.chave)) {
      if (!jovens_()[s.chave.slice(1)]) erro_('SESSAO');
    } else if (s.perfil !== 'Convidado') {
      const ativo = rows_('Autorizados').some(function (a) { return chaveDe_(a) === s.chave && String(a['Situação']) === 'Ativo'; });
      if (!ativo) erro_('SESSAO');
    }
    C.put('ses:' + token, JSON.stringify(s), 1800);
  }
  if (s.validade < Date.now()) erro_('SESSAO');
  return s;
}

function publico_(s) {
  return {
    nome: s.nome, perfil: s.perfil,
    chefe: equipe_(s.perfil),
    baixar: equipe_(s.perfil) || s.perfil === 'Adulto' || (s.perfil === 'Convidado' ? sim_('DOWNLOAD_CONVIDADOS') : sim_('DOWNLOAD_FAMILIAS')),
    enviar: equipe_(s.perfil) || s.perfil === 'Adulto' || (s.perfil !== 'Convidado' && sim_('ENVIO_FAMILIAS')),
    rosto: s.perfil !== 'Convidado' && sim_('BUSCA_ROSTO'),
    aceitou: aceitou_(s),
    contato: cfg_('EMAIL_CONTATO'),
    site: cfg_('NOME_SITE') || 'Fotos GEPA'
  };
}

function aceitou_(s) {
  const v = cfg_('VERSAO_TERMO') || '1';
  const k = 'ace:' + s.chave + ':' + v;
  if (C.get(k)) return true;
  const ok = rows_('Aceites').some(function (r) { return String(r['Chave']) === s.chave && String(r['Versão do termo']) === v; });
  if (ok) C.put(k, '1', 21600);
  return ok;
}

/** Retoma a sessão guardada no celular. */
function retomar(token) {
  const s = sessao_(token);
  return { usuario: publico_(s) };
}

function aceitarTermo(token) {
  const s = sessao_(token);
  const v = cfg_('VERSAO_TERMO') || '1';
  sh_('Aceites').appendRow([new Date(), s.chave, s.nome, s.perfil, v]);
  C.put('ace:' + s.chave + ':' + v, '1', 21600);
  registrar_(s, 'Aceitou o termo', '', '', 'versão ' + v);
  return true;
}

function sair(token) {
  try {
    const s = sessao_(token);
    registrar_(s, 'Saiu');
    C.remove('ses:' + token);
    const sh = sh_('Sessões');
    const v = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
    for (let i = v.length - 1; i >= 1; i--) if (v[i][0] === token) sh.deleteRow(i + 1);
  } catch (e) { }
  return true;
}

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Álbuns: índice do banco de imagens (Fotos GEPA, drive-27.sp)        */
/* Estrutura lida: Ano › Mês › Evento, ou Antigas › Evento.             */
/* Toda pasta que tem fotos dentro vira um álbum.                      */
/* Pastas que começam com "_" ou listadas em PASTAS_OCULTAS ficam fora. */
/* ------------------------------------------------------------------ */

const MESES_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function api_(caminho, params) {
  const q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
  const r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/' + caminho + '?' + q,
    { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Drive: ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText());
}

function listarTudo_(q) {
  let driveId = P.getProperty('DRIVE_ID');
  if (driveId === null) {
    driveId = api_('files/' + P.getProperty('PASTA_FOTOS'), { fields: 'driveId', supportsAllDrives: true }).driveId || '';
    P.setProperty('DRIVE_ID', driveId);
  }
  let out = [], tok = '';
  do {
    const p = { q: q, pageSize: 1000, supportsAllDrives: true, includeItemsFromAllDrives: true,
      fields: 'nextPageToken,files(id,name,parents,createdTime,imageMediaMetadata/time)' };
    if (driveId) { p.corpora = 'drive'; p.driveId = driveId; } else p.corpora = 'user';
    if (tok) p.pageToken = tok;
    const r = api_('files', p);
    out = out.concat(r.files || []);
    tok = r.nextPageToken;
  } while (tok);
  return out;
}

function ocultas_() {
  return (cfg_('PASTAS_OCULTAS') || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(String);
}

/** Lê o nome da pasta do evento e descobre título, data e seção. */
function lerNomeAlbum_(nome, anoPai, mesPai) {
  let titulo = String(nome).trim(), data = null, m;
  if ((m = titulo.match(/^(\d{4})[-.](\d{2})[-.](\d{2})(.*)$/))) { data = [+m[1], +m[2], +m[3]]; titulo = m[4]; }
  else if ((m = titulo.match(/^(\d{2})[-.\/](\d{2})[-.\/](\d{4})(.*)$/))) { data = [+m[3], +m[2], +m[1]]; titulo = m[4]; }
  else if (anoPai && (m = titulo.match(/^(\d{2})[-.](\d{2})(?!\d)(.*)$/))) { data = [anoPai, +m[1], +m[2]]; titulo = m[3]; }
  titulo = titulo.replace(/^\s*a\s+\d{1,2}(\/\d{1,2})?\s*/i, '').replace(/^\s*[-–·:]+\s*/, '').trim();
  let secao = '';
  const t = titulo.match(/\[([^\]]+)\]/);
  if (t) { secao = t[1].trim(); titulo = titulo.replace(t[0], '').trim(); }
  if (!data && anoPai && mesPai) data = [anoPai, mesPai, 1];
  if (!data && (m = titulo.match(/\b(19|20)(\d{2})\b/))) data = [+(m[1] + m[2]), 1, 1];
  return { titulo: titulo || String(nome), data: data ? new Date(data[0], data[1] - 1, data[2]).getTime() : null, secao: secao };
}

function mesDoNome_(nome) {
  const n = String(nome).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (let i = 0; i < 12; i++) {
    const mm = MESES_PT[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (n.indexOf(mm) >= 0) return i + 1;
  }
  return 0;
}

/** Monta o índice completo. Roda a cada 15 minutos e pelo menu da planilha. */
function atualizarAgora() { atualizarIndice(true); }

/** Há foto ou pasta nova/alterada no Drive desde t? (consulta leve, 1 resultado) */
function mudouDesde_(t) {
  let driveId = P.getProperty('DRIVE_ID') || '';
  const iso = new Date(t - 120000).toISOString();
  const p = { q: "modifiedTime > '" + iso + "' and trashed = false and (mimeType contains 'image/' or mimeType = 'application/vnd.google-apps.folder')",
    pageSize: 1, fields: 'files(id)', supportsAllDrives: true, includeItemsFromAllDrives: true };
  if (driveId) { p.corpora = 'drive'; p.driveId = driveId; } else p.corpora = 'user';
  return (api_('files', p).files || []).length > 0;
}

function atualizarIndice(forcar) {
  forcar = forcar === true;
  const ult = +(P.getProperty('INDICE_EM') || 0);
  if (!forcar && ult && Date.now() - ult < 6 * 3600e3) {
    let mudou = true;
    try { mudou = mudouDesde_(ult); } catch (e) { }
    if (!mudou) {
      const us = +(P.getProperty('SYNC_ADULTOS') || 0);
      if (Date.now() - us > 7 * 864e5) { try { sincronizarAdultos(); } catch (e) { Logger.log('Sincronização: ' + e); } }
      return;
    }
  }
  const inicio = Date.now();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const raiz = P.getProperty('PASTA_FOTOS');
    const ocultas = ocultas_();
    const pastas = {};
    listarTudo_("mimeType = 'application/vnd.google-apps.folder' and trashed = false").forEach(function (f) {
      pastas[f.id] = { nome: f.name, pai: (f.parents || [])[0], criado: f.createdTime };
    });
    const cam = {};
    function caminho(id) {
      if (id in cam) return cam[id];
      if (id === raiz) return (cam[id] = []);
      const p = pastas[id];
      if (!p || !p.pai) return (cam[id] = null);
      const acima = caminho(p.pai);
      return (cam[id] = acima === null ? null : acima.concat([p.nome]));
    }
    const grupos = {};
    listarTudo_("mimeType contains 'image/' and trashed = false").forEach(function (f) {
      const pai = (f.parents || [])[0];
      if (!pai || pai === raiz) return;
      const c = caminho(pai);
      if (!c || !c.length) return;
      if (c.some(function (s) { return /^_/.test(s) || ocultas.indexOf(String(s).trim().toLowerCase()) >= 0; })) return;
      (grupos[pai] = grupos[pai] || []).push(f);
    });
    const albuns = [], fotos = {};
    Object.keys(grupos).forEach(function (id) {
      const c = caminho(id);
      const nome = c[c.length - 1];
      const anoPai = /^\d{4}$/.test(c[0]) ? +c[0] : 0;
      let mesPai = 0;
      for (let i = 1; i < c.length - 1; i++) { const mm = mesDoNome_(c[i]); if (mm) mesPai = mm; }
      const info = lerNomeAlbum_(nome, anoPai, mesPai || (c.length === 2 ? mesDoNome_(nome) : 0));
      const lista = grupos[id].sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
      let data = info.data;
      if (!data) {
        let menor = null;
        lista.forEach(function (f) {
          const t = f.imageMediaMetadata && f.imageMediaMetadata.time;
          if (t) { const m = t.match(/^(\d{4}):(\d{2}):(\d{2})/); if (m) { const d = new Date(+m[1], +m[2] - 1, +m[3]).getTime(); if (!menor || d < menor) menor = d; } }
        });
        data = menor || new Date(pastas[id].criado).getTime();
      }
      let titulo = info.titulo;
      if (c.length === 2 && anoPai && mesDoNome_(nome)) titulo = MESES_PT[mesDoNome_(nome) - 1].replace(/^./, function (x) { return x.toUpperCase(); }) + ' ' + anoPai;
      const ultimo = lista.reduce(function (mx, f) { const t = new Date(f.createdTime).getTime(); return t > mx ? t : mx; }, 0);
      albuns.push({ id: id, nome: titulo, secao: info.secao, data: data,
        ano: anoPai ? String(anoPai) : (c[0] === 'Antigas' ? 'Antigas' : String(new Date(data).getFullYear())),
        qtd: lista.length, capa: lista[0].id, atualizado: ultimo });
      fotos[id] = lista.map(function (f) { return f.id; });
    });
    albuns.sort(function (a, b) { return b.data - a.data; });
    salvarIndice_({ albuns: albuns, fotos: fotos, gerado: Date.now() });
    P.setProperty('INDICE_EM', String(inicio));
  } finally { lock.releaseLock(); }
  const us0 = +(P.getProperty('SYNC_ADULTOS') || 0);
  if (Date.now() - us0 > 7 * 864e5) { try { sincronizarAdultos(); } catch (e) { Logger.log('Sincronização: ' + e); } }
}

function arquivoIndice_() {
  const id = P.getProperty('INDICE');
  if (id) { try { return DriveApp.getFileById(id); } catch (e) { } }
  const f = DriveApp.getFolderById(P.getProperty('PASTA_SIS')).createFile('indice-fotos.json', '{}', 'application/json');
  P.setProperty('INDICE', f.getId());
  return f;
}

function salvarIndice_(ind) {
  arquivoIndice_().setContent(JSON.stringify(ind));
  C.remove('albuns');
  try { C.put('albuns', JSON.stringify(ind.albuns), 21600); } catch (e) { }
  const lotes = {};
  Object.keys(ind.fotos).forEach(function (k) { const v = JSON.stringify(ind.fotos[k]); if (v.length < 95000) lotes['alb:' + k] = v; });
  const ks = Object.keys(lotes);
  for (let i = 0; i < ks.length; i += 50) {
    const parte = {};
    ks.slice(i, i + 50).forEach(function (k) { parte[k] = lotes[k]; });
    try { C.putAll(parte, 21600); } catch (e) { }
  }
}

function lerIndice_() {
  const t = arquivoIndice_().getBlob().getDataAsString();
  const ind = t && t.length > 2 ? JSON.parse(t) : null;
  if (!ind || !ind.albuns) { atualizarIndice(); return JSON.parse(arquivoIndice_().getBlob().getDataAsString()); }
  return ind;
}

/** Atualiza um álbum só, depois de envio, aprovação ou retirada. */
function atualizarAlbum_(albumId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ind = lerIndice_();
    const pasta = DriveApp.getFolderById(albumId);
    const arqs = pasta.searchFiles("mimeType contains 'image/' and trashed = false");
    const l = [];
    let ult = 0;
    while (arqs.hasNext()) { const x = arqs.next(); l.push([x.getId(), x.getName()]); ult = Math.max(ult, x.getDateCreated().getTime()); }
    l.sort(function (a, b) { return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0; });
    ind.albuns = ind.albuns.filter(function (a) { return a.id !== albumId; });
    delete ind.fotos[albumId];
    if (l.length) {
      // descobre ano e mês pelas pastas acima
      const nomes = [];
      let p = pasta, ano = 0, mes = 0;
      while (p.getParents().hasNext()) {
        p = p.getParents().next();
        if (p.getId() === P.getProperty('PASTA_FOTOS')) break;
        nomes.unshift(p.getName());
      }
      if (nomes.length && /^\d{4}$/.test(nomes[0])) ano = +nomes[0];
      nomes.forEach(function (n) { const m = mesDoNome_(n); if (m) mes = m; });
      const info = lerNomeAlbum_(pasta.getName(), ano, mes);
      const data = info.data || pasta.getDateCreated().getTime();
      ind.albuns.push({ id: albumId, nome: info.titulo, secao: info.secao, data: data,
        ano: ano ? String(ano) : (nomes[0] === 'Antigas' ? 'Antigas' : String(new Date(data).getFullYear())),
        qtd: l.length, capa: l[0][0], atualizado: ult });
      ind.fotos[albumId] = l.map(function (x) { return x[0]; });
      ind.albuns.sort(function (a, b) { return b.data - a.data; });
    }
    salvarIndice_(ind);
  } finally { lock.releaseLock(); }
}

function todosAlbuns_() {
  const c = C.get('albuns');
  if (c) return comMarcas_(JSON.parse(c));
  const ind = lerIndice_();
  try { C.put('albuns', JSON.stringify(ind.albuns), 21600); } catch (e) { }
  return comMarcas_(ind.albuns);
}

/* Marcação de seções feita fora do nome da pasta (aba "Álbuns" da planilha).
   Vale só para álbuns cujo nome não traz [Seção]. */
function abaAlbuns_() {
  let sh = sh_('Álbuns');
  if (!sh) {
    sh = ss_().insertSheet('Álbuns');
    sh.getRange(1, 1, 1, 6).setValues([['ID da pasta', 'Álbum', 'Data', 'Seções ou tipo', 'Origem', 'Atividade no Paxtu']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
/** Desfaz a marcação retroativa: apaga da aba Álbuns as linhas com origem "Paxtu (retroativo)". */
function desfazerMarcasPaxtu() {
  const sh = sh_('Álbuns');
  let n = 0;
  if (sh && sh.getLastRow() > 1) {
    const v = sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues();
    for (let i = v.length - 1; i >= 0; i--) if (String(v[i][4]) === 'Paxtu (retroativo)') { sh.deleteRow(i + 2); n++; }
  }
  C.remove('marcas');
  console.log('Marcas retroativas apagadas: ' + n + '. Ficaram ' + Math.max(0, sh.getLastRow() - 1) + ' linhas.');
}

function marcas_() {
  const c = C.get('marcas');
  if (c) return JSON.parse(c);
  const m = {}, sh = sh_('Álbuns');
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) { if (r[0] && r[3]) m[String(r[0])] = String(r[3]); });
  try { C.put('marcas', JSON.stringify(m), 21600); } catch (e) { }
  return m;
}
function comMarcas_(lista) {
  const m = marcas_();
  return lista.map(function (a) { return (!a.secao && m[a.id]) ? Object.assign({}, a, { secao: m[a.id] }) : a; });
}

/* Retroativo: liga os álbuns antigos às atividades cadastradas no Paxtu (aba "Atividades Paxtu" do painel do Adulto),
   pela data e pelas palavras do nome. Rodar uma vez pelo editor ou pelo menu. */
function marcarAlbunsPaxtu() {
  const av = SpreadsheetApp.openById(PLANILHA_ADULTO).getSheetByName('Atividades Paxtu').getDataRange().getDisplayValues().slice(1).filter(function (r) { return r[0]; });
  const porDia = {};
  av.forEach(function (r) { (porDia[r[0]] = porDia[r[0]] || []).push(r); });
  const pal = function (t) { return semAc_(t).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; }); };
  const sh = abaAlbuns_(), ja = {};
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { ja[String(r[0])] = 1; });
  const linhas = [];
  lerIndice_().albuns.forEach(function (a) {
    if (a.secao || ja[a.id] || !a.data) return;
    const base = new Date(a.data);
    let cand = [];
    for (let d = 0; d <= 2 && !cand.length; d++) {
      [d, -d].forEach(function (k) {
        const dt = Utilities.formatDate(new Date(base.getTime() + k * 864e5), 'America/Sao_Paulo', 'yyyy-MM-dd');
        (porDia[dt] || []).forEach(function (r) { if (cand.indexOf(r) < 0 && (d === 0 || pontos_(pal(a.nome), pal(r[2])) > 0)) cand.push(r); });
      });
    }
    if (!cand.length) return;
    if (cand.length > 1) {
      const pa = pal(a.nome);
      const sc = cand.map(function (r) { return pontos_(pa, pal(r[2])); });
      const mx = Math.max.apply(null, sc);
      if (mx > 0) cand = cand.filter(function (r, i) { return sc[i] === mx; });
    }
    const secs = [];
    cand.forEach(function (r) { String(r[3] || '').split(', ').filter(String).forEach(function (s) { if (secs.indexOf(s) < 0) secs.push(s); }); });
    linhas.push([a.id, a.nome, Utilities.formatDate(base, 'America/Sao_Paulo', 'dd/MM/yyyy'), secs.length ? secs.join(', ') : 'Atividade de grupo', 'Paxtu (retroativo)', cand.map(function (r) { return r[2]; }).join(' | ')]);
  });
  if (linhas.length) sh.getRange(sh.getLastRow() + 1, 1, linhas.length, 6).setValues(linhas);
  C.remove('marcas');
  return linhas.length + ' álbuns marcados';
}
function semAc_(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function pontos_(a, b) { let n = 0; a.forEach(function (w) { if (b.indexOf(w) >= 0) n++; }); return n; }

function albunsDe_(s) {
  const todos = todosAlbuns_();
  if (s.perfil !== 'Convidado' || !s.albuns) return todos;
  const lib = s.albuns.split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(String);
  return todos.filter(function (a) { return lib.indexOf(a.nome.toLowerCase()) >= 0 || lib.indexOf(a.id.toLowerCase()) >= 0; });
}

function listarAlbuns(token) {
  const s = sessao_(token);
  const dias = parseInt(cfg_('DIAS_NOVO'), 10) || 8;
  return { albuns: albunsDe_(s), novoDesde: Date.now() - dias * 864e5 };
}

function fotosDoAlbum_(albumId) {
  const c = C.get('alb:' + albumId);
  if (c) return JSON.parse(c);
  const ids = lerIndice_().fotos[albumId] || [];
  try { C.put('alb:' + albumId, JSON.stringify(ids), 21600); } catch (e) { }
  return ids;
}


function podeVerAlbum_(s, albumId) {
  if (!albunsDe_(s).some(function (a) { return a.id === albumId; })) erro_('Álbum não disponível.');
}

function listarFotos(token, albumId) {
  const s = sessao_(token);
  podeVerAlbum_(s, albumId);
  registrar_(s, 'Abriu álbum', albumId);
  return fotosDoAlbum_(albumId);
}

/** Miniaturas (tam 400) ou foto grande (tam 1600) em base64. */
function imagens(token, albumId, ids, tam) {
  const s = sessao_(token);
  if (albumId === '_pend') { if (!equipe_(s.perfil)) erro_('Sem permissão.'); }
  else {
    podeVerAlbum_(s, albumId);
    const doAlbum = fotosDoAlbum_(albumId);
    ids = ids.filter(function (id) { return doAlbum.indexOf(id) >= 0; });
  }
  tam = tam >= 1000 ? 1600 : (tam >= 700 ? 800 : 400);
  ids = ids.slice(0, tam === 400 ? 30 : (tam === 800 ? 12 : 2));
  const pre = tam === 400 ? 'm4:' : 'm8:';
  const out = {}, faltam = [];
  if (tam !== 1600) {
    const cc = C.getAll(ids.map(function (id) { return pre + id; }));
    ids.forEach(function (id) { if (cc[pre + id]) out[id] = cc[pre + id]; else faltam.push(id); });
  } else faltam.push.apply(faltam, ids);
  if (!faltam.length) return out;

  const tok = ScriptApp.getOAuthToken();
  const h = { Authorization: 'Bearer ' + tok };
  const meta = UrlFetchApp.fetchAll(faltam.map(function (id) {
    return { url: 'https://www.googleapis.com/drive/v3/files/' + id + '?fields=thumbnailLink&supportsAllDrives=true', headers: h, muteHttpExceptions: true };
  }));
  const pedidos = [], quem = [];
  meta.forEach(function (r, i) {
    try {
      const l = JSON.parse(r.getContentText()).thumbnailLink;
      if (l) { pedidos.push({ url: l.replace(/=s\d+.*$/, '=s' + tam), headers: h, muteHttpExceptions: true }); quem.push(faltam[i]); }
    } catch (e) { }
  });
  const res = pedidos.length ? UrlFetchApp.fetchAll(pedidos) : [];
  const guardar = {};
  res.forEach(function (r, i) {
    const id = quem[i];
    if (r.getResponseCode() !== 200) return;
    const b = r.getBlob();
    const d = 'data:' + (b.getContentType() || 'image/jpeg') + ';base64,' + Utilities.base64Encode(b.getBytes());
    out[id] = d;
    if (tam !== 1600 && d.length < 95000) guardar[pre + id] = d;
  });
  // Plano B: miniatura do DriveApp
  faltam.forEach(function (id) {
    if (out[id]) return;
    try {
      const b = DriveApp.getFileById(id).getThumbnail();
      if (b) out[id] = 'data:image/png;base64,' + Utilities.base64Encode(b.getBytes());
    } catch (e) { }
  });
  try { if (Object.keys(guardar).length) C.putAll(guardar, 21600); } catch (e) { }
  return out;
}

/* ------------------------------------------------------------------ */
/* Download, retirada                                                  */
/* ------------------------------------------------------------------ */

/** Registra o download e devolve o código de rastreio que vai na marca da foto. */
function registrarDownload(token, albumId, fotoId) {
  const s = sessao_(token);
  if (!publico_(s).baixar) erro_('Download não liberado para o seu perfil.');
  podeVerAlbum_(s, albumId);
  const rastreio = codigoAleatorio_(6);
  registrar_(s, 'Baixou foto', albumId, fotoId, 'rastreio ' + rastreio);
  return { rastreio: rastreio, data: Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy') };
}

/** Tira a foto do site na hora e avisa a chefia. */
function pedirRetirada(token, albumId, fotoId, motivo) {
  const s = sessao_(token);
  podeVerAlbum_(s, albumId);
  if (fotosDoAlbum_(albumId).indexOf(fotoId) < 0) erro_('Foto não encontrada.');
  const f = DriveApp.getFileById(fotoId);
  f.moveTo(DriveApp.getFolderById(P.getProperty('PASTA_RET')));
  f.setDescription((f.getDescription() || '') + '\nRetirada a pedido de ' + s.nome + ' (' + s.chave + ') em ' +
    Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm') + '. Álbum de origem: ' + albumId);
  atualizarAlbum_(albumId);
  sh_('Pedidos').appendRow([new Date(), s.chave, s.nome, 'Retirada', albumId, fotoId, String(motivo || ''), 'Retirada do site']);
  registrar_(s, 'Pediu retirada', albumId, fotoId, String(motivo || ''));
  const para = cfg_('EMAIL_CONTATO');
  if (para) {
    try {
      MailApp.sendEmail({ noReply: true, name: 'Fotos GEPA', to: para, subject: 'Fotos GEPA: pedido de retirada', body:
        s.nome + ' pediu a retirada de uma foto.\nMotivo: ' + (motivo || 'não informado') +
        '\n\nA foto já saiu do site e está na pasta _Retiradas.\nArquivo: https://drive.google.com/file/d/' + fotoId });
    } catch (e) { }
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Envio de fotos                                                      */
/* ------------------------------------------------------------------ */

function filha_(pai, testa, criarNome) {
  const it = pai.getFolders();
  while (it.hasNext()) { const f = it.next(); if (testa(f.getName())) return f; }
  return pai.createFolder(criarNome);
}

/** Chefia cria álbum novo em Fotos GEPA › Ano › Mês. data = 'AAAA-MM-DD'. */
function criarAlbum(token, data, nome, secao) {
  const s = sessao_(token);
  if (!equipe_(s.perfil)) erro_('Só escotistas e dirigentes criam álbuns.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) erro_('Data inválida.');
  nome = String(nome || '').replace(/[\[\]\/\\]/g, '').trim();
  if (!nome) erro_('Dê um nome ao álbum.');
  secao = String(secao || '').replace(/[\[\]\/\\]/g, '').trim();
  if (!secao) erro_('Marque a seção ou o tipo de atividade.');
  const ano = data.slice(0, 4), mes = +data.slice(5, 7);
  const raiz = DriveApp.getFolderById(P.getProperty('PASTA_FOTOS'));
  const pAno = filha_(raiz, function (n) { return n.trim() === ano; }, ano);
  const nomeMes = MESES_PT[mes - 1].replace(/^./, function (x) { return x.toUpperCase(); });
  const pMes = filha_(pAno, function (n) { return mesDoNome_(n) === mes; }, ('0' + mes).slice(-2) + ' - ' + nomeMes);
  const pasta = pMes.createFolder(data + ' - ' + nome + (secao ? ' [' + secao + ']' : ''));
  registrar_(s, 'Criou álbum', pasta.getId(), '', pasta.getName());
  return { id: pasta.getId() };
}

/** Recebe uma foto (já reduzida no celular). Escotistas e dirigentes publicam direto; os demais vão para aprovação. */
function enviarFoto(token, albumId, nomeArq, base64) {
  const s = sessao_(token);
  const u = publico_(s);
  if (!u.enviar) erro_('Envio não liberado para o seu perfil.');
  const existe = todosAlbuns_().some(function (a) { return a.id === albumId; });
  let destino;
  if (equipe_(s.perfil)) {
    destino = DriveApp.getFolderById(albumId);
    let p = destino, dentro = false;
    while (p.getParents().hasNext()) { p = p.getParents().next(); if (p.getId() === P.getProperty('PASTA_FOTOS')) { dentro = true; break; } }
    if (!dentro) erro_('Álbum fora do banco de fotos.');
  } else {
    if (!existe) erro_('Álbum não encontrado.');
    const pend = DriveApp.getFolderById(P.getProperty('PASTA_PEND'));
    const it = pend.getFoldersByName(albumId);
    destino = it.hasNext() ? it.next() : pend.createFolder(albumId);
  }
  const quando = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMdd_HHmmss');
  const limpo = String(nomeArq || 'foto').replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '_').slice(0, 40);
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), 'image/jpeg', quando + '_' + limpo + '.jpg');
  const f = destino.createFile(blob);
  f.setDescription('Enviada por ' + s.nome + ' (' + s.chave + ', ' + s.perfil + ') em ' +
    Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm') + ' pelo site.');
  if (equipe_(s.perfil)) atualizarAlbum_(albumId);
  registrar_(s, equipe_(s.perfil) ? 'Enviou foto' : 'Enviou foto para aprovação', albumId, f.getId(), nomeArq);
  return { ok: true, pendente: !equipe_(s.perfil) };
}

/* ------------------------------------------------------------------ */
/* Aprovação (chefia)                                                  */
/* ------------------------------------------------------------------ */

function listarPendentes(token) {
  const s = sessao_(token);
  if (!equipe_(s.perfil)) erro_('Sem permissão.');
  const nomes = {};
  todosAlbuns_().forEach(function (a) { nomes[a.id] = a.nome; });
  const pend = DriveApp.getFolderById(P.getProperty('PASTA_PEND'));
  const out = [];
  const pastas = pend.getFolders();
  while (pastas.hasNext()) {
    const p = pastas.next();
    const arqs = p.getFiles();
    while (arqs.hasNext()) {
      const f = arqs.next();
      out.push({ id: f.getId(), album: p.getName(), albumNome: nomes[p.getName()] || '(álbum removido)',
        por: (f.getDescription() || '').replace(/^Enviada por /, '').replace(/ pelo site\.$/, ''), data: f.getDateCreated().getTime() });
    }
  }
  out.sort(function (a, b) { return a.data - b.data; });
  return out;
}

function decidirPendentes(token, ids, aprovar) {
  const s = sessao_(token);
  if (!equipe_(s.perfil)) erro_('Sem permissão.');
  const pend = DriveApp.getFolderById(P.getProperty('PASTA_PEND'));
  let n = 0;
  const mexidos = {};
  ids.forEach(function (id) {
    const f = DriveApp.getFileById(id);
    const pais = f.getParents();
    if (!pais.hasNext()) return;
    const p = pais.next();
    if (!p.getParents().hasNext() || p.getParents().next().getId() !== pend.getId()) return;
    if (aprovar) {
      f.moveTo(DriveApp.getFolderById(p.getName()));
      f.setDescription(f.getDescription() + '\nAprovada por ' + s.nome + ' em ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm') + '.');
      mexidos[p.getName()] = 1;
    } else {
      f.setTrashed(true);
    }
    registrar_(s, aprovar ? 'Aprovou foto' : 'Recusou foto', p.getName(), id);
    n++;
  });
  Object.keys(mexidos).forEach(atualizarAlbum_);
  return n;
}


/* ------------------------------------------------------------------ */
/* Adultos: sincroniza com a aba Acessos do painel do Adulto (semanal) */
/* ------------------------------------------------------------------ */

/** Escotista = chefe ou assistente de seção; Dirigente = diretoria. Os dois fazem tudo. Os demais adultos são "Adulto". */
function perfilDeFuncao_(func) {
  const f = String(func || '');
  if (/chefe de se|assistente/i.test(f)) return 'Escotista';
  if (/diretor|presidente/i.test(f)) return 'Dirigente';
  return 'Adulto';
}
function perfilFixo_(obs) { return /Administradora|perfil fixo/i.test(String(obs || '')); }

function sincronizarAdultos() {
  const v = SpreadsheetApp.openById(PLANILHA_ADULTO).getSheetByName('Acessos').getDataRange().getValues();
  let h = -1;
  for (let i = 0; i < Math.min(10, v.length); i++) if (String(v[i][0]).trim() === 'Nome') { h = i; break; }
  if (h < 0) throw new Error('Cabeçalho da aba Acessos não encontrado.');
  const cab = v[h].map(String);
  const iN = cab.indexOf('Nome'), iR = cab.indexOf('Reg'), iF = cab.indexOf('Funções no Paxtu'), iE = cab.indexOf('E-mail Escoteiros do Brasil');
  const paxtu = {};
  v.slice(h + 1).forEach(function (r) {
    const reg = regBase_(r[iR]);
    if (!reg) return;
    const em = String(r[iE] || '');
    paxtu[reg] = { nome: String(r[iN]), email: em.indexOf('@') > 0 ? em.trim().toLowerCase() : '', func: String(r[iF] || '') };
  });
  const sh = sh_('Autorizados');
  const linhas = rows_('Autorizados');
  const tem = {};
  linhas.forEach(function (r) {
    const reg = regBase_(r['Registro']);
    if (!reg || !/^(Chefe|Escotista|Dirigente|Adulto)$/.test(String(r['Perfil']))) return;
    tem[reg] = 1;
    const p = paxtu[reg];
    if (p) {
      if (!String(r['E-mail']).trim() && p.email) sh.getRange(r._l, 3).setValue(p.email);
      const novo = perfilDeFuncao_(p.func);
      if (!perfilFixo_(r['Observação']) && String(r['Perfil']) !== novo) sh.getRange(r._l, 4).setValue(novo);
      if (String(r['Situação']) === 'Desligado' && /Saiu do Paxtu/.test(String(r['Observação']))) {
        sh.getRange(r._l, 5).setValue('Ativo');
        sh.getRange(r._l, 7).setValue(p.func || 'Sem função no Paxtu');
      }
    } else if (String(r['Situação']) === 'Ativo' && !/Administradora/.test(String(r['Observação']))) {
      sh.getRange(r._l, 5).setValue('Desligado');
      sh.getRange(r._l, 7).setValue('Saiu do Paxtu em ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy'));
    }
  });
  const novos = [];
  Object.keys(paxtu).forEach(function (reg) {
    if (tem[reg]) return;
    const p = paxtu[reg];
    novos.push([reg, p.nome, p.email, perfilDeFuncao_(p.func), 'Ativo', '', (p.email ? '' : 'Sem e-mail no Paxtu: preencher o e-mail para liberar · ') + (p.func || 'Sem função no Paxtu')]);
  });
  ajustarValidacao_();
  if (novos.length) sh.getRange(sh.getLastRow() + 1, 1, novos.length, 7).setValues(novos);
  P.setProperty('SYNC_ADULTOS', String(Date.now()));
  return novos.length;
}

/* ------------------------------------------------------------------ */
/* Pedido de acesso das famílias                                       */
/* ------------------------------------------------------------------ */

function jovens_() {
  const c = C.get('jovens');
  if (c) return JSON.parse(c);
  const v = SpreadsheetApp.openById(PLANILHA_ADULTO).getSheetByName('Jovens').getDataRange().getValues();
  let h = -1;
  for (let i = 0; i < Math.min(10, v.length); i++) if (String(v[i][0]).trim() === 'Reg') { h = i; break; }
  const out = {};
  if (h >= 0) {
    const cab = v[h].map(String);
    const iN = cab.indexOf('Nome'), iS = cab.indexOf('Seção'), iSaiu = cab.indexOf('Saiu do grupo?');
    v.slice(h + 1).forEach(function (r) {
      const reg = regBase_(r[0]);
      if (!reg) return;
      if (iSaiu >= 0 && /^s/i.test(String(r[iSaiu]))) return;
      out[reg] = { nome: String(r[iN] || ''), secao: String(r[iS] || '') };
    });
  }
  try { C.put('jovens', JSON.stringify(out), 3600); } catch (e) { }
  return out;
}

function ajustarValidacao_() {
  if (P.getProperty('VALID_V4')) return;
  sh_('Autorizados').getRange('D2:D3000').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Escotista', 'Dirigente', 'Adulto', 'Família', 'Jovem'], true).setAllowInvalid(true).build());
  sh_('Autorizados').getRange('E2:E3000').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Ativo', 'Pendente', 'Desligado', 'Recusado'], true).setAllowInvalid(true).build());
  P.setProperty('VALID_V4', '1');
}

/** Formulário "Pedir acesso" da tela de entrada. */
function pedirAcesso(d) {
  d = d || {};
  const reg = regBase_(d.registro);
  const nome = String(d.nome || '').trim().slice(0, 120);
  const email = String(d.email || '').trim().toLowerCase();
  const par = String(d.parentesco || '').trim().slice(0, 40);
  if (!reg) erro_('Digite o registro escoteiro do jovem.');
  if (nome.length < 5) erro_('Digite o seu nome completo.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) erro_('E-mail inválido.');
  if (!par) erro_('Escolha o parentesco.');
  if (!d.autorizo) erro_('Para ter acesso, é preciso marcar a autorização de uso de imagem.');
  const lim = 'pa:' + email;
  if (C.get(lim)) erro_('Pedido já enviado. Aguarde a aprovação da chefia.');
  const js = jovens_();
  const jovem = js[reg] || js[regBase_(String(d.registro).replace(/\D/g, '').slice(0, -1))];
  const regOk = js[reg] ? reg : (jovem ? regBase_(String(d.registro).replace(/\D/g, '').slice(0, -1)) : '');
  // Mensagem igual nos dois casos, para não revelar se o registro existe
  const msg = 'Pedido enviado. Quando os escotistas aprovarem, você recebe um e-mail e já pode entrar.';
  C.put(lim, '1', 3600);
  if (!jovem) {
    sh_('Pedidos').appendRow([new Date(), email, nome, 'Acesso (registro não encontrado)', '', '', 'Registro informado: ' + d.registro + ' · ' + par, 'Não criado']);
    return msg;
  }
  const ja = rows_('Autorizados').some(function (r) {
    return String(r['E-mail']).trim().toLowerCase() === email && regBase_(r['Jovem vinculado']) === regOk && /Ativo|Pendente/.test(String(r['Situação']));
  });
  if (ja) return msg;
  ajustarValidacao_();
  const agora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');
  sh_('Autorizados').appendRow(['', nome, email, 'Família', 'Pendente', regOk,
    'Pedido pelo site em ' + agora + ' · ' + par + ' · autorizou o uso de imagem do jovem no site de fotos (termo versão ' + (cfg_('VERSAO_TERMO') || '1') + ')']);
  sh_('Pedidos').appendRow([new Date(), email, nome, 'Acesso', '', '', par + ' de ' + jovem.nome + ' (' + jovem.secao + ')', 'Aguardando']);
  const para = cfg_('EMAIL_CONTATO');
  if (para) {
    try {
      MailApp.sendEmail({ noReply: true, name: 'Fotos GEPA', to: para, subject: 'Fotos GEPA: novo pedido de acesso', body:
        nome + ' (' + par + ') pediu acesso às fotos.\nJovem: ' + jovem.nome + ' · ' + jovem.secao +
        '\n\nAprove ou recuse no site, na aba Aprovar.' });
    } catch (e) { }
  }
  return msg;
}

function listarPedidosAcesso(token) {
  const s = sessao_(token);
  if (!equipe_(s.perfil)) erro_('Sem permissão.');
  const js = jovens_();
  return rows_('Autorizados').filter(function (r) { return String(r['Situação']) === 'Pendente'; }).map(function (r) {
    const j = js[regBase_(r['Jovem vinculado'])] || {};
    return { linha: r._l, nome: String(r['Nome']), email: String(r['E-mail']), jovem: j.nome || '(registro ' + r['Jovem vinculado'] + ')',
      secao: j.secao || '', obs: String(r['Observação']) };
  });
}

function decidirAcesso(token, linha, aprovar) {
  const s = sessao_(token);
  if (!equipe_(s.perfil)) erro_('Sem permissão.');
  const sh = sh_('Autorizados');
  const r = sh.getRange(linha, 1, 1, 7).getValues()[0];
  if (String(r[4]) !== 'Pendente') erro_('Este pedido já foi decidido.');
  sh.getRange(linha, 5).setValue(aprovar ? 'Ativo' : 'Recusado');
  sh.getRange(linha, 7).setValue(r[6] + ' · ' + (aprovar ? 'aprovado' : 'recusado') + ' por ' + s.nome + ' em ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy'));
  registrar_(s, aprovar ? 'Aprovou acesso' : 'Recusou acesso', '', '', String(r[2]));
  if (aprovar) {
    try {
      MailApp.sendEmail({ noReply: true, to: String(r[2]), name: cfg_('NOME_SITE') || 'Fotos GEPA', subject: 'Seu acesso às Fotos do GEPA foi liberado',
        htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1b2a22"><p>Olá, ' + String(r[1]).split(' ')[0] + '!</p>' +
          '<p>Seu acesso às <b>Fotos do GEPA 27/SP</b> foi liberado. Para entrar, use o registro escoteiro do jovem ou este e-mail.</p>' +
          (cfg_('LINK_SITE') ? '<p><a href="' + cfg_('LINK_SITE') + '">Abrir as Fotos do GEPA</a></p>' : '') +
          '<p style="color:#667">Grupo Escoteiro Padre Anchieta, 27/SP</p></div>' });
    } catch (e) { }
  }
  return true;
}


/** Registro da busca por rosto: só quem buscou, onde e quantas fotos. Nenhuma imagem. */
function registrarBuscaRosto(token, escopo, fotos, achadas) {
  const s = sessao_(token);
  if (!publico_(s).rosto) erro_('Busca por rosto não liberada.');
  registrar_(s, 'Buscou por rosto', '', '', String(escopo).slice(0, 200) + ' · ' + fotos + ' fotos analisadas no aparelho · ' + achadas + ' parecidas');
  return true;
}

/** Rodar pelo editor: reclassifica agora os adultos pela função no Paxtu. */
function reclassificarAdultos() { P.deleteProperty('SYNC_ADULTOS'); return sincronizarAdultos(); }
