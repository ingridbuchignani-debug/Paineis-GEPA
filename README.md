# Painéis GEPA

Três painéis criados no Grupo Escoteiro Padre Anchieta 27/SP (Botucatu), abertos para qualquer Grupo Escoteiro usar e adaptar. Todos rodam de graça no Google (Planilhas e Apps Script) e têm visual de site, não de planilha. Os painéis do Adulto e das Ninhadas usam o **Paxtu** como fonte oficial: os dados do Paxtu são atualizados automaticamente, e o que a chefia registra no painel volta para o Paxtu.

| Painel | Para quem | Precisa de |
|---|---|---|
| [Adulto Voluntário](painel-adulto/) | Diretoria de Métodos Educativos e APFs | Conta Google do grupo e login do Paxtu |
| [Ninhadas](painel-ninhadas/) | Chefia do Ramo Filhotes | Conta Google do grupo, login do Paxtu e, para o Pergunte, uma chave gratuita do Gemini |
| [Caça ao Tesouro](painel-caca-ao-tesouro/) | Chefia de qualquer ramo | Só a conta Google; a chave do Gemini é opcional |

## [Painel de Acompanhamento do Adulto Voluntário](painel-adulto/)

![Visão geral do Painel do Adulto Voluntário: números de formação, registros e acompanhamentos](docs/img/painel-adulto.jpg)

Para o Diretor de Métodos Educativos e os APFs acompanharem a formação dos adultos do grupo:

- adultos ativos vindos do Paxtu, com funções, APF, validade do registro e documentos;
- cursos e níveis, separando curso concluído de nível concluído, e o próximo passo de cada adulto;
- acompanhamento anual de competências por formulário;
- Rotas de aprendizagem com autoavaliação e conferência do APF;
- registros vencidos ou a vencer dos jovens de todas as seções, com mensagem pronta para as famílias;
- certificados numerados (inclusive de participação para todos os presentes de uma atividade da Ninhada) e certificado automático de anos de boas atividades;
- calendário do grupo, distrital, regional e nacional.

## [Painel das Ninhadas](painel-ninhadas/) (Ramo Filhotes)

![Visão geral do Painel das Ninhadas: avisos, previsão do tempo, números e próximas atividades](docs/img/painel-ninhadas.jpg)

Para a chefia de seção do Ramo Filhotes:

- Filhotes vindos do Paxtu, ficha médica, lembrete de renovação por WhatsApp e fila de espera;
- progressão de Paco, Tixa, Lipe e Nina lançada direto no Paxtu, com aviso de quem está perto da próxima conquista;
- chamada da atividade, com os itens de progressão lançados no Paxtu para quem esteve presente;
- calendário por ciclo, cadastro de atividade, banco de fichas, texto para WhatsApp e relato para o histórico do Paxtu;
- previsão do tempo para as próximas atividades, com aviso de chuva, calor e frio;
- financeiro, verba CMDCA e documentos pendentes;
- **Pergunte**: assistente com Gemini que responde dúvidas da chefia usando só documentos oficiais (POR, Estatuto, Resoluções do CAN, políticas e manuais dos ramos) e mostra a fonte. Documentos antigos que conflitam com o POR 2025 valem menos e aparecem marcados.

## [Painel Caça ao Tesouro](painel-caca-ao-tesouro/)

![Painel Caça ao Tesouro: formulário e roteiro da chefia de uma atividade conjunta (exemplo fictício)](docs/img/painel-caca-ao-tesouro.jpg)

Monta caças ao tesouro prontas para imprimir para os cinco ramos, em três níveis de dificuldade: sinais de pista, códigos (Morse, Pigpen, César, Vigenère), coordenadas GPS e outras formas de esconder a pista, sempre com uma dica para dobrar no cartão. Gera o roteiro da chefia com as respostas, os cartões, a lista de materiais e o checklist de segurança, e permite atividades conjuntas de várias seções no mesmo percurso.

## Como usar

Cada painel é independente e tem o próprio passo a passo de instalação no README da sua pasta (veja a tabela acima para o que cada um precisa). O jeito mais simples é criar o projeto no Apps Script e colar os arquivos da pasta `src/`. Quem usa o [clasp](https://github.com/google/clasp) pode subir a pasta `src/` direto; o `.clasp.json` (que guarda o ID do seu projeto) já está no `.gitignore`.

## Compatibilidade

- Testado com o Paxtu em novembro de 2026.
- A conexão com o Paxtu (`Paxtu.gs`) é a mesma nos painéis do Adulto e das Ninhadas: se o Paxtu mudar, corrija nos dois.
- Os painéis seguem as cores da identidade visual da UEB, com contraste ajustado para leitura (WCAG AA), foco visível no teclado e ícones [Lucide](https://lucide.dev) (licença ISC) embutidos no código.

As imagens mostram só números e atividades do grupo; o exemplo da Caça ao Tesouro é fictício.

## Segurança e privacidade

- Nenhum dado de jovens ou adultos fica neste repositório: tudo vem do Paxtu e fica na conta Google do próprio grupo.
- O login do Paxtu e a chave do Gemini ficam guardados só na conta de quem instala, nunca no código.
- O acesso aos painéis é controlado por uma lista de e-mails liberados.
- A IA (Gemini) e os serviços externos (previsão do tempo, mapa, Firecrawl) não recebem nomes nem fichas: só a pergunta, trechos de documentos oficiais, coordenadas ou endereços de páginas públicas.
- A planilha modelo em `painel-adulto/modelo/` só tem cabeçalhos, fórmulas e listas oficiais, sem dados de pessoas.

## Contribuir

Achou um erro ou melhorou algo? Abra uma *issue* ou um *pull request*. O Paxtu muda de vez em quando, e avisos de que alguma função parou ajudam todos os grupos.

## Créditos e licença

Criado por Ingrid Buchignani de Oliveira (GEPA 27/SP) e colaboradores. Licença [MIT](LICENSE): pode usar, copiar e adaptar, mantendo o crédito.

Projeto independente, sem vínculo oficial com a Escoteiros do Brasil.

## Novidades de dezembro de 2026

- `site-fotos/`: site Fotos do GEPA (álbuns, busca por rosto no aparelho, envio com aprovação, marca no download, seções ligadas às atividades do Paxtu).
- `guias/`: Guia dos painéis e Cartilha de boas-vindas, em formato de livro.
- `portal/`: geradores das páginas do Portal GEPA 27/SP no Google Sites.
- `painel-adulto/src/FotosPaxtu.gs`: lê as atividades de cada seção no Paxtu para marcar os álbuns de fotos.
