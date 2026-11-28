/* ===== Caça ao Tesouro: configuração do grupo =====
   Preencha só este arquivo para usar o painel em outro grupo escoteiro.
   Depois rode instalarCaca() uma vez no editor (cria as abas da planilha). */

var CONFIG = {
  NOME_GRUPO: 'Grupo Escoteiro Exemplo',
  NOME_CURTO: 'GE Exemplo 000/UF',
  CIDADE: 'Cidade/UF',
  PLANILHA_ID: '',  // planilha que guarda acesso, caças salvas e registro de níveis ('' = planilha à qual o script está ligado)
  LOCAL_PADRAO: { nome: 'Sede do grupo', lat: null, lon: null },  // centro do mapa quando a chefia não informa coordenadas
  SECOES: [                        // nome da seção e ramo: filhotes, lobinho, escoteiro, senior, pioneiro
    ['Ninhada', 'filhotes'],
    ['Alcateia', 'lobinho'],
    ['Tropa Escoteira', 'escoteiro'],
    ['Tropa Sênior', 'senior'],
    ['Clã Pioneiro', 'pioneiro']
  ]
};
