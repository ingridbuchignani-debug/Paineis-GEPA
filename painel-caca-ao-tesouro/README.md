# Painel Caça ao Tesouro

Painel em Google Apps Script que monta caças ao tesouro prontas para imprimir, com desafios adequados a cada ramo dos Escoteiros do Brasil e a três níveis de dificuldade.

## O que faz

- **5 ramos e 3 níveis**: Filhotes (desenhos, passos de gigante, setas), Lobinho (charadas, códigos com tabela, primeiros sinais de pista), Escoteiro (sinais de pista completos, Morse, César, rumo e passos), Sênior e Pioneiro (coordenadas GPS, cifras de Vigenère, coordenadas cifradas).
- **23 tipos de desafio**, cada um com uma dica para dobrar no cartão: sinais de pista, Morse, Pigpen, César, Vigenère, alfabeto invertido, letras viram números, anagrama, escrita no espelho, mensagem escondida nas primeiras letras, tinta invisível, cartão em pedaços, rumo e passos, pontos cardeais e coordenadas.
- **Roteiro da chefia** com respostas e preparação, **cartões** para imprimir, palavra secreta, materiais e **checklist de segurança** (com lembrete da Regra 141 do POR para atividades fora da sede).
- **Atividade conjunta**: várias seções no mesmo percurso, cada ramo com os próprios cartões.
- **Percurso** em linhas, com atalhos e botão "Minha localização" (GPS do celular); mapa do OpenStreetMap e QR Code opcionais.
- **Caças salvas** e **registro** das caças aplicadas, com o próximo nível sugerido para cada seção.
- **IA opcional** (Gemini) para a história e as charadas.
- Identidade visual dos Escoteiros do Brasil (Montserrat, cores institucionais e dos ramos, logos dos ramos).

## Como instalar

1. Crie uma planilha e um projeto Apps Script.
2. Crie os arquivos `Config`, `Biblioteca`, `Codigo` (script) e `Painel` (HTML) com o conteúdo de `src/`.
3. Em `Config.gs`, preencha o nome do grupo, `PLANILHA_ID` e as seções com o ramo de cada uma.
4. Rode `instalarCaca` uma vez no editor e autorize.
5. Implante como app da Web: executar como você; acesso restrito ao domínio do grupo.
6. Coloque os e-mails da chefia na aba **Acesso** da planilha.
7. Opcional: em Configurações do projeto › Propriedades do script, crie `GEMINI_KEY` com a sua chave do Google AI Studio.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `Config.gs` | Configuração do grupo |
| `Biblioteca.gs` | Ramos, níveis, desafios, dicas, cifras e montagem da caça |
| `Codigo.gs` | Acesso, geração, IA, busca de endereço, caças salvas e registro |
| `Painel.html` | Tela, desenhos dos sinais e impressão |

Sinais de pista conforme "Os primeiros meses de uma nova Tropa Escoteira" (Escoteiros do Brasil). Confira os desafios com a chefia antes de aplicar com os jovens.
