/* ===== Caça ao Tesouro: biblioteca de ramos, níveis e desafios =====
   Tudo aqui é fixo (não usa IA). A IA, se ligada, só escreve a história e as charadas.
   Referência dos sinais de pista: "Os primeiros meses de uma nova Tropa Escoteira" (Escoteiros do Brasil),
   página de sinais de pista: todos os sinais da página estão desenhados no painel (Painel.html, NOMES_SINAIS). */

var RAMOS_ = {
  filhotes:  { nome: 'Ramo Filhotes', secao: 'Ninhada', idade: '5 a 6 anos e meio', equipe: 'a Ninhada toda, junto com a chefia',
               estilo: 'História lúdica com um personagem que perdeu algo. A chefia lê as pistas em voz alta; os cartões têm desenhos grandes e quase nenhum texto.' },
  lobinho:   { nome: 'Ramo Lobinho', secao: 'Alcateia', idade: '6 anos e meio a 11 anos', equipe: 'matilhas',
               estilo: 'Ambientação da Jângal. Charadas, códigos fáceis com tabela e os primeiros sinais de pista.' },
  escoteiro: { nome: 'Ramo Escoteiro', secao: 'Tropa Escoteira', idade: '11 a 15 anos', equipe: 'patrulhas',
               estilo: 'Patrulhas em desafio. Sinais de pista completos, Morse, cifra de César e rumo e passos com bússola.' },
  senior:    { nome: 'Ramo Sênior', secao: 'Tropa Sênior', idade: '15 a 18 anos', equipe: 'patrulhas',
               estilo: 'Geocaching de verdade: coordenadas no GPS do celular, cifras mais difíceis e pistas encadeadas.' },
  pioneiro:  { nome: 'Ramo Pioneiro', secao: 'Clã Pioneiro', idade: '18 a 22 anos incompletos', equipe: 'equipes de interesse',
               estilo: 'Desafio de alta dificuldade ou serviço: o Clã também pode usar este painel para montar a caça de outro ramo e aplicá-la.' }
};

/* Para cada ramo e nível: quantas estações, tipos de desafio sorteados, tempo e se o cartão traz a tabela de apoio */
var NIVEIS_ = {
  filhotes: {
    1: { nome: 'Primeiros passos', estacoes: 3, tempo: '20 a 30 minutos', tipos: ['figura'], tabela: true },
    2: { nome: 'Pequenos exploradores', estacoes: 4, tempo: '30 a 40 minutos', tipos: ['figura', 'passos', 'setas', 'quebraCabeca'], tabela: true },
    3: { nome: 'Grandes exploradores', estacoes: 5, tempo: '40 a 50 minutos', tipos: ['setas', 'passos', 'figura', 'sinal', 'invisivel'], tabela: true }
  },
  lobinho: {
    1: { nome: 'Lobinho Pata Tenra', estacoes: 4, tempo: '40 minutos', tipos: ['numeros', 'anagrama', 'setas', 'sinal', 'espelho'], tabela: true },
    2: { nome: 'Lobinho Saltador', estacoes: 5, tempo: '50 minutos', tipos: ['invertido', 'charada', 'sinal', 'passos', 'acrostico', 'invisivel'], tabela: true },
    3: { nome: 'Lobinho Rastreador', estacoes: 6, tempo: '1 hora', tipos: ['invertido', 'charada', 'sinal', 'cardeal', 'acrostico', 'morse', 'quebraCabeca', 'sinaisNaturais'], tabela: true }
  },
  escoteiro: {
    1: { nome: 'Pista', estacoes: 5, tempo: '1 hora', tipos: ['sinal', 'morse', 'trilha', 'rumo', 'pigpen', 'acrostico', 'sinaisNaturais', 'sinalCodigo'], tabela: true },
    2: { nome: 'Trilha', estacoes: 6, tempo: '1 hora e 15 minutos', tipos: ['morse', 'cesar', 'rumo', 'trilha', 'sinal', 'pigpen', 'invisivel', 'sinaisNaturais', 'sinalCodigo', 'mensagemSinais'], tabela: false },
    3: { nome: 'Rumo', estacoes: 7, tempo: '1 hora e 30 minutos', tipos: ['cesar', 'morse', 'rumo', 'trilha', 'mensagemSinais', 'pigpen', 'acrostico', 'sinalCodigo'], tabela: false, cesarOculto: true }
  },
  senior: {
    1: { nome: 'Coordenada', estacoes: 5, tempo: '1 hora e 30 minutos', tipos: ['coordenada', 'rumo', 'morse', 'cesar', 'pigpen'], tabela: false },
    2: { nome: 'Multi-cache', estacoes: 6, tempo: '2 horas', tipos: ['coordenadaGMS', 'coordCifrada', 'vigenere', 'rumo'], tabela: false },
    3: { nome: 'Mistério', estacoes: 7, tempo: '2 horas e 30 minutos', tipos: ['coordCifrada', 'vigenere', 'coordenadaGMS', 'cesar'], tabela: false, cesarOculto: true, vigenereOculta: true }
  },
  pioneiro: {
    1: { nome: 'Navegador', estacoes: 5, tempo: '2 horas', tipos: ['coordenadaGMS', 'vigenere', 'rumo', 'coordCifrada'], tabela: false },
    2: { nome: 'Desbravador', estacoes: 6, tempo: '2 horas e 30 minutos', tipos: ['coordCifrada', 'vigenere', 'coordenadaGMS', 'cesar'], tabela: false, cesarOculto: true },
    3: { nome: 'Mestre da pista', estacoes: 8, tempo: '3 horas', tipos: ['coordCifrada', 'vigenere', 'coordenadaGMS', 'cesar', 'rumo'], tabela: false, cesarOculto: true, vigenereOculta: true }
  }
};

var BRINCADEIRAS_FILHOTES_ = [
  'Antes de procurar a próxima pista, todos imitam o animal que a chefia escolher.',
  'Contem juntos até 10 pulando num pé só.',
  'Achem 3 folhas de tamanhos diferentes e mostrem para a chefia.',
  'Façam uma roda e cantem uma canção da Ninhada.',
  'Encontrem algo verde, algo marrom e algo amarelo.',
  'Andem como formiguinhas em fila até a chefia dizer "já".',
  'Abracem uma árvore e escutem: que barulhos vocês ouvem?'
];

/* Desenhos simples para os Filhotes, escolhidos pela palavra do local */
var PICTOS_ = [
  [/arvor|árvor|pe de|pé de|mangueira|ipe|ipê/i, 'arvore'], [/port[aã]o|porta|entrada/i, 'porta'],
  [/banco|cadeira/i, 'banco'], [/mastro|bandeira/i, 'bandeira'], [/flor|jardim|canteiro/i, 'flor'],
  [/pedra|rocha/i, 'pedra'], [/escada|degrau/i, 'escada'], [/casa|sede|sala|cabana/i, 'casa'],
  [/bebedouro|torneira|agua|água|pia/i, 'agua'], [/balan[cç]o|brinquedo|escorregador|parquinho/i, 'brinquedo']
];

var MORSE_ = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
  N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.' };

var CHARADAS_ = [
  [/arvor|árvor/i, 'Tenho tronco mas não sou elefante, tenho folhas mas não sou livro. Onde estou?'],
  [/port[aã]o|porta/i, 'Abro para quem chega e fecho para quem sai. Quem sou eu?'],
  [/banco/i, 'Tenho pernas mas não ando, tenho assento mas não sou carro. Quem sou eu?'],
  [/mastro|bandeira/i, 'Sou alto e magro, e todo sábado alguém sobe em mim tremulando ao vento. Quem sou eu?'],
  [/escada/i, 'Subo e desço sem sair do lugar. Quem sou eu?'],
  [/bebedouro|torneira/i, 'Quem tem sede me procura, e eu dou água fresquinha. Quem sou eu?'],
  [/sede|sala|casa/i, 'Tenho porta, tenho janela, e é aqui que a nossa turma se encontra. Onde estou?'],
  [/pedra/i, 'Sou dura, fico quieta no chão e não tenho medo de chuva. Quem sou eu?']
];

/* ---------- utilidades ---------- */
function rnd_(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
function sem_(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function so_(t) { return sem_(t).toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim(); }
function cesar_(t, k) { return so_(t).replace(/[A-Z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65); }); }
function invertido_(t) { return so_(t).replace(/[A-Z]/g, function (c) { return String.fromCharCode(90 - (c.charCodeAt(0) - 65)); }); }
function numeros_(t) { return so_(t).split(' ').map(function (w) { return w.split('').map(function (c) { return /[A-Z]/.test(c) ? (c.charCodeAt(0) - 64) : c; }).join('-'); }).join('  /  '); }
function morse_(t) { return so_(t).split(' ').map(function (w) { return w.split('').map(function (c) { return MORSE_[c] || c; }).join(' '); }).join('  /  '); }
function vigenere_(t, chave) {
  var k = so_(chave).replace(/[^A-Z]/g, ''), i = 0;
  return so_(t).replace(/[A-Z]/g, function (c) { var d = k.charCodeAt(i++ % k.length) - 65; return String.fromCharCode((c.charCodeAt(0) - 65 + d) % 26 + 65); });
}
function anagrama_(t, r) {
  return so_(t).split(' ').map(function (w) {
    var a = w.split(''), tentativas = 0;
    do { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } } while (a.join('') === w && a.length > 1 && ++tentativas < 10);
    return a.join('');
  }).join(' ');
}
function gms_(v, pos, neg) {
  var s = v < 0 ? neg : pos; v = Math.abs(v);
  var g = Math.floor(v), mf = (v - g) * 60, m = Math.floor(mf), seg = (mf - m) * 60;
  return g + '° ' + ('0' + m).slice(-2) + "' " + seg.toFixed(1).replace('.', ',') + '" ' + s;
}
function cifraNum_(n) { return String(n).replace(/\d/g, function (d) { return 'ABCDEFGHIJ'.charAt(+d); }); }
function picto_(local) { for (var i = 0; i < PICTOS_.length; i++) if (PICTOS_[i][0].test(local)) return PICTOS_[i][1]; return ''; }

/* Lê os locais digitados pela chefia: uma linha por local, "nome | rumo | passos | lat, lon" (só o nome é obrigatório) */
function lerLocais_(texto) {
  if (Array.isArray(texto)) return texto.filter(function (o) { return o && String(o.nome || '').trim(); }).map(function (o) {
    var x = { nome: String(o.nome).trim() }, n;
    if (o.rumo !== '' && o.rumo != null && !isNaN(n = parseFloat(String(o.rumo).replace(',', '.')))) x.rumo = Math.round(n) % 360;
    if (o.passos !== '' && o.passos != null && !isNaN(n = parseInt(o.passos, 10))) x.passos = n;
    var c = String(o.coord || '').match(/(-?\d+[.,]\d+)\s*[,;\s]\s*(-?\d+[.,]\d+)/);
    if (c) { x.lat = +c[1].replace(',', '.'); x.lon = +c[2].replace(',', '.'); }
    return x;
  });
  return String(texto || '').split('\n').map(function (l) { return l.trim(); }).filter(String).map(function (l) {
    var p = l.split('|').map(function (x) { return x.trim(); }), o = { nome: p[0] };
    if (p[1]) { var r = parseFloat(p[1].replace(',', '.')); if (!isNaN(r)) o.rumo = Math.round(r) % 360; }
    if (p[2]) { var n = parseInt(p[2], 10); if (!isNaN(n)) o.passos = n; }
    if (p[3]) { var c = p[3].match(/(-?\d+[.,]\d+)\s*[,;\s]\s*(-?\d+[.,]\d+)/); if (c) { o.lat = +c[1].replace(',', '.'); o.lon = +c[2].replace(',', '.'); } }
    return o;
  });
}

/* ---------- desafios ----------
   Cada um recebe o contexto da estação e devolve o cartão (o que os jovens recebem),
   a resposta e as instruções para a chefia. Se faltar um dado (rumo, coordenada), devolve null
   e o gerador escolhe outro tipo. */
var DESAFIOS_ = {
  figura: function (c) {
    return { nome: 'Desenho do lugar', cartao: { texto: 'Para onde vamos agora?', picto: picto_(c.prox.nome) || 'livre' },
      resposta: c.prox.nome, chefia: picto_(c.prox.nome) ? 'Mostre o desenho e pergunte onde existe isso por perto.' : 'Desenhe no quadro do cartão o próximo lugar (' + c.prox.nome + ') antes da atividade.' };
  },
  passos: function (c) {
    var n = c.atual.passos;
    return { nome: c.ramo === 'filhotes' ? 'Pulos e passos' : 'Contar passos',
      cartao: { texto: c.ramo === 'filhotes' ? 'Deem ' + (n || '___') + ' passos de gigante para a frente e procurem a próxima pista!' : 'Daqui, contem ' + (n || '___') + ' passos na direção indicada pela chefia.' },
      resposta: c.prox.nome, chefia: n ? 'Teste antes: ' + n + ' passos de uma criança a partir de ' + c.atual.nome + ' devem chegar perto de ' + c.prox.nome + '.' : 'Meça os passos no local e escreva no cartão.' };
  },
  setas: function (c) {
    return { nome: 'Siga as setas', cartao: { texto: c.ramo === 'filhotes' ? 'Sigam as setas no chão!' : 'Sigam os sinais de pista no chão até a próxima pista.', sinais: ['caminho', 'caminho', 'oculto'], passosOculto: c.atual.passos || 4 },
      resposta: c.prox.nome, material: ['gravetos ou giz para as setas'],
      chefia: 'Monte com gravetos ou giz uma trilha de setas (sinal "caminho a seguir") de ' + c.atual.nome + ' até ' + c.prox.nome + ', do lado direito do caminho e baixa, até 1 metro de altura.' };
  },
  sinal: function (c) {
    var leg = c.nivel.tabela, p = c.atual.passos || 5;
    return { nome: 'Sinal de pista', cartao: { texto: 'O que este sinal quer dizer?', sinais: ['oculto'], passosOculto: p, legenda: leg ? 'Objeto oculto a ' + p + ' passos nesta direção' : '' },
      resposta: 'A próxima pista está escondida a ' + p + ' passos, na direção da seta (' + c.prox.nome + ').',
      chefia: 'Desenhe o sinal no chão perto de ' + c.atual.nome + ', com a seta apontando para ' + c.prox.nome + ' e o número ' + p + ' no quadrado.' };
  },
  trilha: function (c) {
    return { nome: 'Trilha de sinais', cartao: { texto: 'Comecem no sinal de começo de pista e sigam até o fim de pista. Atenção aos sinais de perigo e de caminho a evitar.', sinais: ['inicio', 'caminho', 'evitar', 'perigo', 'fim'], legenda: c.nivel.tabela ? 'legenda' : '' },
      resposta: c.prox.nome, material: ['gravetos, pedras ou giz para os sinais'],
      chefia: 'Monte uma trilha de sinais de ' + c.atual.nome + ' até ' + c.prox.nome + ': começo de pista, setas de caminho a seguir, "caminho a evitar" nos cruzamentos, um sinal de perigo onde houver risco real e o fim de pista junto à próxima pista. Distâncias: de 20 em 20 metros em mata, de 30 em 30 em campo.' };
  },
  mensagemSinais: function (c) {
    var p = c.atual.passos || 10;
    // sorteia o miolo da mensagem entre os sinais do material oficial; sempre termina no objeto oculto
    var meio = [['espere', 'esperem aqui'], ['obstaculo', 'saltem o obstáculo'], ['pressa', 'sigam a toda pressa'], ['dividiu', 'o grupo se dividiu (dois para um lado, quatro para o outro)'],
                ['perigo', 'cuidado com o perigo'], ['agua', 'há água boa para beber'], ['aguaMa', 'a água daqui não é boa para beber'], ['evitar', 'evitem aquele caminho']];
    var esc = meio.slice().sort(function () { return c.r() - 0.5; }).slice(0, 3);
    var sinais = [esc[0][0], 'caminho', esc[1][0], esc[2][0], 'oculto'];
    return { nome: 'Mensagem em sinais', cartao: { texto: 'Leiam a mensagem deixada pela patrulha que passou antes de vocês.', sinais: sinais, passosOculto: p },
      resposta: esc[0][1].charAt(0).toUpperCase() + esc[0][1].slice(1) + ', sigam o caminho, ' + esc[1][1] + ', ' + esc[2][1] + ' e procurem a pista a ' + p + ' passos (' + c.prox.nome + ').',
      chefia: 'Reproduza no chão a sequência de sinais do cartão, na ordem, terminando a ' + p + ' passos de ' + c.prox.nome + '.' };
  },
  sinaisNaturais: function (c) {
    var tipo = ['pedras', 'gravetos', 'capim', 'pedra'][Math.floor(c.r() * 4)];
    var como = { pedras: 'pedrinhas formando setas no chão', gravetos: 'galhos e gravetos formando setas', capim: 'tufos de capim amarrados, com a ponta virada para a direção', pedra: 'setas riscadas em pedras com carvão' }[tipo];
    return { nome: 'Sinais da natureza', cartao: { texto: 'Desta vez não há setas desenhadas: procurem sinais feitos com o que a natureza oferece.', sinais: [tipo, 'fim'], legenda: c.nivel.tabela ? 'Siga os sinais até o fim de pista' : '' },
      resposta: c.prox.nome, material: ['pedras, gravetos, capim ou carvão do próprio local'],
      chefia: 'Marque o caminho de ' + c.atual.nome + ' até ' + c.prox.nome + ' com ' + como + ', do lado direito do caminho e a até 1 metro do chão. Termine com o sinal de fim de pista.' };
  },
  sinalCodigo: function (c) {
    var pool = [['acampamento', 'Acampamento nesta direção'], ['km2', 'Siga dois quilômetros nesta direção'], ['socorro', 'Pedido de socorro'], ['paz', 'Paz: o jogo ainda não começou'],
                ['guerra', 'Guerra: o jogo já começou'], ['reuniao', 'Voltem todos ao ponto de reunião'], ['voltei', 'Voltei ao ponto de reunião'], ['aguaMa', 'Água má para beber'], ['dividiu', 'Dois seguiram nesta direção e quatro na outra']];
    var e = pool.slice().sort(function () { return c.r() - 0.5; }).slice(0, 3);
    return { nome: 'Leitura de sinais', cartao: { texto: 'Antes de seguir, escrevam o que quer dizer cada sinal. A chefia confere e entrega a próxima pista.', sinais: e.map(function (x) { return x[0]; }) },
      resposta: e.map(function (x) { return x[1]; }).join(' / ') + ' (depois: ' + c.prox.nome + ')',
      chefia: 'Confira as respostas. Com tudo certo, diga ou mostre onde está a próxima pista (' + c.prox.nome + ').' };
  },
  numeros: function (c) {
    return { nome: 'Letras viram números', cartao: { texto: 'Decifrem o nome do próximo lugar:', codigo: numeros_(c.prox.nome), tabela: c.nivel.tabela ? 'numeros' : '' },
      resposta: so_(c.prox.nome), chefia: 'Código: A=1, B=2, C=3... até Z=26.' };
  },
  anagrama: function (c) {
    return { nome: 'Letras embaralhadas', cartao: { texto: 'As letras se misturaram! Que lugar é este?', codigo: anagrama_(c.prox.nome, c.r) },
      resposta: so_(c.prox.nome), chefia: 'Se a matilha travar, diga a primeira letra.' };
  },
  invertido: function (c) {
    return { nome: 'Alfabeto invertido', cartao: { texto: 'O Bagheera escreveu ao contrário. Decifrem:', codigo: invertido_(c.prox.nome), tabela: c.nivel.tabela ? 'invertido' : '' },
      resposta: so_(c.prox.nome), chefia: 'Código: A vira Z, B vira Y, C vira X...' };
  },
  charada: function (c) {
    var ch = ''; for (var i = 0; i < CHARADAS_.length; i++) if (CHARADAS_[i][0].test(c.prox.nome)) { ch = CHARADAS_[i][1]; break; }
    return { nome: 'Charada', cartao: { texto: ch || '(charada sobre "' + c.prox.nome + '")', charada: !ch },
      resposta: c.prox.nome, chefia: ch ? 'Charada pronta da biblioteca.' : 'Sem charada pronta para este lugar: gere a história com a IA ou escreva uma charada no cartão.' };
  },
  cardeal: function (c) {
    if (c.atual.rumo == null) return null;
    var nomes = ['Norte', 'Nordeste', 'Leste', 'Sudeste', 'Sul', 'Sudoeste', 'Oeste', 'Noroeste'], d = nomes[Math.round(c.atual.rumo / 45) % 8];
    return { nome: 'Pontos cardeais', cartao: { texto: 'Descubram onde o sol nasce (Leste). Agora andem ' + (c.atual.passos || '___') + ' passos para o ' + d + '.' },
      resposta: c.prox.nome, material: ['bússola (opcional, para conferir)'], chefia: 'De ' + c.atual.nome + ', o próximo lugar fica a ' + d + '.' };
  },
  morse: function (c) {
    return { nome: 'Código Morse', cartao: { texto: 'Mensagem em Morse (/ separa palavras):', codigo: morse_(c.prox.nome), tabela: c.nivel.tabela ? 'morse' : '' },
      resposta: so_(c.prox.nome), chefia: 'Opcional: transmita a mensagem com apito ou lanterna em vez de entregar o cartão.' };
  },
  cesar: function (c) {
    var k = 3 + Math.floor(c.r() * 10), oculto = c.nivel.cesarOculto;
    return { nome: 'Cifra de César', cartao: { texto: oculto ? 'Cifra de César. A chave é o número de letras da palavra "' + ['PATRULHA', 'MOCHILA', 'BUSSOLA', 'FOGUEIRA', 'BARRACA'][k % 5] + '".' : 'Cifra de César com chave ' + k + ': cada letra andou ' + k + ' casas para a frente no alfabeto.', codigo: cesar_(c.prox.nome, oculto ? ['PATRULHA', 'MOCHILA', 'BUSSOLA', 'FOGUEIRA', 'BARRACA'][k % 5].length : k) },
      resposta: so_(c.prox.nome), chefia: 'Chave: ' + (oculto ? ['PATRULHA', 'MOCHILA', 'BUSSOLA', 'FOGUEIRA', 'BARRACA'][k % 5].length : k) + '. Para decifrar, volte essa quantidade de casas.' };
  },
  rumo: function (c) {
    if (c.atual.rumo == null) return null;
    return { nome: 'Rumo e passos', cartao: { texto: 'Com a bússola, sigam o rumo ' + c.atual.rumo + '° por ' + (c.atual.passos || '___') + ' passos duplos.' },
      resposta: c.prox.nome, material: ['bússola por patrulha'], chefia: 'Confira no local: de ' + c.atual.nome + ', rumo ' + c.atual.rumo + '° e ' + (c.atual.passos || '___') + ' passos duplos levam a ' + c.prox.nome + '.' };
  },
  coordenada: function (c) {
    if (c.prox.lat == null) return null;
    return { nome: 'Coordenada GPS', cartao: { texto: 'Próximo ponto no GPS (graus decimais):', codigo: c.prox.lat.toFixed(5).replace('.', ',') + '   ' + c.prox.lon.toFixed(5).replace('.', ',') },
      resposta: c.prox.nome, material: ['celular com GPS (app c:geo, GC Wizard ou o mapa do celular)'], chefia: 'Precisão do GPS do celular: uns 5 a 10 metros. Esconda a pista num lugar que dê para achar procurando nessa área.' };
  },
  coordenadaGMS: function (c) {
    if (c.prox.lat == null) return null;
    return { nome: 'Coordenada em graus, minutos e segundos', cartao: { texto: 'Próximo ponto (converta se o seu app pedir graus decimais):', codigo: gms_(c.prox.lat, 'N', 'S') + '   ' + gms_(c.prox.lon, 'L', 'O') },
      resposta: c.prox.nome, material: ['celular com GPS'], chefia: 'Em decimal: ' + c.prox.lat.toFixed(5) + ', ' + c.prox.lon.toFixed(5) + '.' };
  },
  coordCifrada: function (c) {
    if (c.prox.lat == null) return null;
    var la = c.prox.lat.toFixed(5), lo = c.prox.lon.toFixed(5);
    return { nome: 'Coordenada cifrada', cartao: { texto: 'Cada letra é um algarismo (descubram a regra: o A vale zero). Sinal de menos é "-".', codigo: cifraNum_(la) + '   ' + cifraNum_(lo) },
      resposta: la + ', ' + lo + ' (' + c.prox.nome + ')', material: ['celular com GPS'], chefia: 'Regra: A=0, B=1, C=2... J=9. Coordenada: ' + la + ', ' + lo + '.' };
  },
  espelho: function (c) {
    return { nome: 'Escrita no espelho', cartao: { texto: 'Esta mensagem foi escrita ao contrário, como num espelho:', codigo: so_(c.prox.nome), espelho: true },
      resposta: so_(c.prox.nome), material: ['um espelhinho (opcional)'], chefia: 'Se tiver um espelho, deixe junto do cartão.' };
  },
  acrostico: function (c) {
    var w = so_(c.prox.nome).replace(/ /g, ''), banco = ACROSTICO_, frase = w.split('').map(function (l, i) { var op = banco[l] || [l]; return op[(i + Math.floor(c.r() * 3)) % op.length]; });
    return { nome: 'Mensagem escondida', cartao: { texto: 'Uma mensagem está escondida neste bilhete. Leiam com atenção:', frase: frase.join(' ') },
      resposta: so_(c.prox.nome), chefia: 'A resposta está nas primeiras letras de cada palavra.' };
  },
  pigpen: function (c) {
    return { nome: 'Código Pigpen (jogo da velha)', cartao: { texto: 'Cada desenho é uma letra. Decifrem:', pigpen: so_(c.prox.nome), tabela: c.nivel.tabela ? 'pigpen' : '' },
      resposta: so_(c.prox.nome), chefia: 'Código Pigpen: as letras ficam nas casas de dois jogos da velha e dois X; o desenho é o formato da casa (com ponto no segundo de cada par).' };
  },
  invisivel: function (c) {
    return { nome: 'Tinta invisível', cartao: { texto: 'Este papel parece em branco... mas não está! Peçam à chefia para aquecer o papel com cuidado.', invisivel: true },
      resposta: c.prox.nome, material: ['suco de limão e cotonete', 'secador de cabelo ou lâmpada (só a chefia aquece)'],
      chefia: 'Na véspera, escreva "' + c.prox.nome + '" com suco de limão num papel branco e deixe secar. Na hora, a chefia aquece o papel (secador ou lâmpada) e o texto aparece em marrom. Nunca usar fogo direto com os jovens.' };
  },
  quebraCabeca: function (c) {
    return { nome: 'Cartão em pedaços', cartao: { texto: 'Juntem os pedaços para ler a próxima pista:', codigo: so_(c.prox.nome), recortar: true },
      resposta: so_(c.prox.nome), chefia: 'Recorte este cartão em 4 a 6 pedaços e esconda os pedaços perto de ' + c.atual.nome + '.' };
  },
  vigenere: function (c) {
    var chave = ['ESCOTEIRO', 'SEMPRE', 'ALERTA', 'PISTA', 'RUMO'][Math.floor(c.r() * 5)], oculta = c.nivel.vigenereOculta;
    return { nome: 'Cifra de Vigenère', cartao: { texto: oculta ? 'Cifra de Vigenère. A chave está na última palavra do lema escoteiro.' : 'Cifra de Vigenère com a chave ' + chave + '.', codigo: vigenere_(c.prox.nome, oculta ? 'ALERTA' : chave) },
      resposta: so_(c.prox.nome), chefia: 'Chave: ' + (oculta ? 'ALERTA' : chave) + '. Cada letra da chave diz quantas casas andar (A=0, B=1...).' };
  }
};

var ACROSTICO_ = {
  A: ['Amanhã', 'Ainda', 'Alguém'], B: ['Busquem', 'Bem', 'Bastante'], C: ['Corram', 'Cada', 'Com'], D: ['Depois', 'Devagar', 'Dentro'],
  E: ['Esperem', 'Encontrem', 'Ela'], F: ['Fiquem', 'Façam', 'Fácil'], G: ['Gostamos', 'Grande', 'Guardem'], H: ['Hoje', 'Há', 'Hora'],
  I: ['Isso', 'Ideia', 'Igual'], J: ['Juntos', 'Já', 'Jeito'], K: ['Kit', 'Kiwi', 'Karatê'], L: ['Lembrem', 'Lá', 'Longe'],
  M: ['Muito', 'Mais', 'Mesmo'], N: ['Nunca', 'Nossa', 'Novo'], O: ['Olhem', 'Onde', 'Outra'], P: ['Prestem', 'Perto', 'Pouco'],
  Q: ['Quem', 'Quase', 'Quando'], R: ['Rápido', 'Reparem', 'Rindo'], S: ['Sempre', 'Sigam', 'Sem'], T: ['Todos', 'Tudo', 'Tragam'],
  U: ['Usem', 'Um', 'Unidos'], V: ['Vamos', 'Vejam', 'Venham'], W: ['Wi-fi', 'Web', 'Watt'], X: ['Xícara', 'Xadrez', 'Xerife'],
  Y: ['Yoga', 'Yeti', 'Yakisoba'], Z: ['Zebra', 'Zelo', 'Zona'], '0': ['Zero'], '1': ['Um'], '2': ['Dois'], '3': ['Três'], '4': ['Quatro'],
  '5': ['Cinco'], '6': ['Seis'], '7': ['Sete'], '8': ['Oito'], '9': ['Nove']
};

/* Dica para o cartão (dobrada: só abrir se o grupo travar) */
var DICAS_ = {
  figura: 'Olhem em volta: o desenho é de algo que está bem perto.',
  passos: 'Passo de gigante é bem comprido! Contem juntos em voz alta.',
  setas: 'As setas ficam do lado direito do caminho, perto do chão.',
  sinal: 'O número no quadrado é a quantidade de passos.',
  trilha: 'O X no círculo é o começo; o jogo da velha (#) é o fim.',
  mensagemSinais: 'Leiam da esquerda para a direita, como um texto.',
  sinaisNaturais: 'Olhem para o chão do lado direito do caminho: pedras, galhos e capim podem formar setas.',
  sinalCodigo: 'Três pedras em fila pedem ajuda; o X no círculo começa a pista e o # termina.',
  numeros: 'A é 1, B é 2, C é 3...',
  anagrama: 'Comecem pela primeira letra: é a que mais aparece no começo de nomes de lugares?',
  invertido: 'A primeira letra do alfabeto vira a última.',
  charada: 'Pensem em coisas que existem aqui na sede ou no parque.',
  cardeal: 'Abram os braços: a mão direita para onde o sol nasce, a frente é o Norte.',
  morse: 'O E é só um ponto, o T é só um traço.',
  cesar: 'Experimentem voltar letras no alfabeto até a palavra fazer sentido.',
  rumo: 'Zerem a bússola no Norte, girem o limbo até o rumo e sigam a seta.',
  coordenada: 'No mapa do celular, cole a coordenada na busca.',
  coordenadaGMS: 'Graus + minutos/60 + segundos/3600. Sul e Oeste são negativos.',
  coordCifrada: 'São só 10 letras diferentes: elas valem algarismos.',
  vigenere: 'Escrevam a chave repetida embaixo da mensagem e voltem cada letra.',
  espelho: 'Coloquem o cartão na frente de um espelho, ou leiam de trás para a frente.',
  acrostico: 'Olhem só para o começo de cada palavra.',
  pigpen: 'Desenhem dois jogos da velha e dois X e escrevam o alfabeto neles.',
  invisivel: 'O calor revela o que o limão escondeu.',
  quebraCabeca: 'Os pedaços têm bordas que se encaixam; procurem bem perto daqui.'
};

/* ---------- gerador ---------- */
function montarCaca_(p) {
  var ramo = RAMOS_[p.ramo] ? p.ramo : 'escoteiro', nv = NIVEIS_[ramo][p.nivel] ? +p.nivel : 1, nivel = NIVEIS_[ramo][nv];
  var seed = +p.seed || (Date.now() % 100000), r = rnd_(seed);
  var locais = lerLocais_(p.locais);
  var n = Math.max(2, Math.min(12, +p.estacoes || (locais.length >= 3 ? locais.length - 1 : nivel.estacoes)));
  if (locais.length < n + 1) {
    var faltam = n + 1 - locais.length;
    for (var i = 0; i < faltam; i++) locais.push({ nome: 'Local ' + (locais.length + 1) + ' (definir)' });
  }
  locais = locais.slice(0, n + 1); // o último local é o do tesouro
  var avisos = [], est = [], tipos = nivel.tipos.slice(), usados = {};
  var palavra = so_(p.palavra || '').replace(/ /g, '');
  var brinc = BRINCADEIRAS_FILHOTES_.slice().sort(function () { return r() - 0.5; });
  for (var e = 0; e < n; e++) {
    var c = { ramo: ramo, nivel: nivel, r: r, atual: locais[e], prox: locais[e + 1], n: e + 1 };
    // sorteia um tipo, evitando repetir enquanto houver outro disponível
    var ordem = tipos.slice().sort(function (a, b) { return (usados[a] || 0) - (usados[b] || 0) || r() - 0.5; }), d = null, tipo = '';
    for (var k = 0; k < ordem.length && !d; k++) { d = DESAFIOS_[ordem[k]](c); tipo = ordem[k]; }
    if (!d) { d = DESAFIOS_.figura(c); tipo = 'figura'; avisos.push('Estação ' + (e + 1) + ': faltou rumo ou coordenada, usei um desenho do lugar.'); }
    usados[tipo] = (usados[tipo] || 0) + 1;
    if (/Local \d+ \(definir\)/.test(c.prox.nome)) avisos.push('Estação ' + (e + 1) + ': o próximo local ainda não foi definido.');
    d.dica = DICAS_[tipo] || ''; d.tipo = tipo; d.n = e + 1; d.local = c.atual.nome; d.proximo = c.prox.nome;
    if (ramo === 'filhotes') d.brincadeira = brinc[e % brinc.length];
    if (palavra) d.letra = palavra.charAt(e) || '';
    est.push(d);
  }
  if (palavra && palavra.length > n) avisos.push('A palavra secreta tem mais letras (' + palavra.length + ') que estações (' + n + '): as letras que sobram ficam no cartão do tesouro.');
  var semCoord = /senior|pioneiro/.test(ramo) && locais.slice(1).some(function (l) { return l.lat == null; });
  if (semCoord) avisos.push('Para o geocaching de verdade, informe a coordenada (lat, lon) de cada local.');
  var mat = { 'cartões impressos': 1, 'envelopes ou saquinhos plásticos para as pistas': 1, 'o tesouro (lembrança, lanche ou distintivo da atividade)': 1 };
  est.forEach(function (x) { (x.material || []).forEach(function (m) { mat[m] = 1; }); });
  if (ramo !== 'filhotes') mat['lápis e papel por ' + (ramo === 'lobinho' ? 'matilha' : 'patrulha')] = 1;
  return {
    seed: seed, ramo: ramo, ramoNome: RAMOS_[ramo].nome, nivel: nv, nivelNome: nivel.nome, tempo: nivel.tempo, estilo: RAMOS_[ramo].estilo,
    equipe: RAMOS_[ramo].equipe, tema: String(p.tema || '').trim(), foraDaSede: !!p.foraDaSede, palavra: palavra,
    secao: String(p.secao || ''), data: String(p.data || ''), locais: locais, estacoes: est,
    tesouro: { local: locais[n].nome, letras: palavra.slice(n) }, materiais: Object.keys(mat), avisos: avisos, seguranca: seguranca_(ramo, !!p.foraDaSede)
  };
}

function seguranca_(ramo, fora) {
  var s = [
    'Percorrer o trajeto antes e retirar ou sinalizar o que oferece risco (buracos, vidro, fios, plantas com espinho, insetos).',
    'Nenhuma pista em lugar alto, dentro de água, perto de rua com trânsito ou em área fechada sem adulto.',
    'Combinar um sinal de reunião (apito) e um ponto de encontro conhecido por todos.',
    'Contar os jovens no início, a cada estação e no fim.',
    'Kit de primeiros socorros e água à disposição.',
    'Ter a ficha médica dos participantes acessível à chefia responsável.'
  ];
  if (ramo === 'filhotes') s.push('Um adulto acompanha o grupo o tempo todo; os Filhotes nunca procuram pistas sozinhos.', 'Trajeto curto, todo dentro do campo de visão da chefia.');
  if (ramo === 'lobinho') s.push('Cada matilha com um adulto de referência por perto; nenhum lobinho sai sozinho do trajeto.');
  if (ramo === 'escoteiro' || ramo === 'senior') s.push('Patrulhas sempre juntas; combinar horário limite para voltar ao ponto de encontro.');
  if (ramo === 'senior' || ramo === 'pioneiro') s.push('Com GPS: celular carregado, número da chefia salvo e área da atividade combinada antes da saída.');
  if (fora) s.push('Atividade fora da sede: seguir a Regra 141 do POR (autorização dos responsáveis para cada atividade, sem autorização genérica) e comunicar a diretoria.');
  return s;
}
