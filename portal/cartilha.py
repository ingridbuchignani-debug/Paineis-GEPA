exec(open('gera.py').read().split("ini=pagina(")[0])
CSS2='''*{box-sizing:border-box}
body{margin:0;font-family:Montserrat,Arial,sans-serif;color:#1d2a23;background:linear-gradient(180deg,#f6faf8,#e8f0ec);padding:10px;display:flex;flex-direction:column;gap:12px}
.ban{position:relative;overflow:hidden;border-radius:16px;padding:24px 28px;color:#fff;background:linear-gradient(150deg,#0b3d2a 0%,#00602f 45%,#003a6b 100%);display:flex;align-items:center;gap:20px;box-shadow:0 10px 30px rgba(10,40,25,.18)}
.ban::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:34px 34px}
.ban::after{content:"";position:absolute;inset:10px;border:1px solid rgba(255,255,255,.18);border-radius:10px;pointer-events:none}
.ban>*{position:relative}.lg{width:76px;height:76px;border-radius:16px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;flex:none}.lg img{width:60px}
.org{font-size:10.5px;font-weight:800;letter-spacing:.13em;opacity:.85}.ban h1{margin:4px 0;font-size:30px;line-height:1.05;font-weight:800}.ban h1 em{font-style:normal;color:#FFC800}.sub{font-size:13px;opacity:.9;line-height:1.45;max-width:640px}
.nav{display:flex;gap:6px;flex-wrap:wrap}.nav button{font:inherit;font-size:12px;font-weight:700;border:1px solid #cfe1d6;background:#fff;color:#0d6b45;border-radius:999px;padding:6px 12px;cursor:pointer}.nav button:hover{background:#eef6f1}
details{background:#fff;border:1px solid #e3e9e5;border-left:5px solid var(--k,#00853F);border-radius:12px;overflow:hidden}
summary{list-style:none;cursor:pointer;padding:14px 18px;display:flex;align-items:center;gap:12px}summary::-webkit-details-marker{display:none}
summary:focus-visible{outline:3px solid #0072BB;outline-offset:-3px}
.nu{width:30px;height:30px;border-radius:9px;background:color-mix(in srgb,var(--k,#00853F) 12%,#fff);color:var(--k,#00853F);font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;flex:none}
.st{flex:1;font-size:16px;font-weight:700}.ch{width:18px;height:18px;color:#6b7a72;transition:transform .2s}details[open] .ch{transform:rotate(180deg)}
.cp{padding:0 18px 18px 60px;font-size:14px;line-height:1.6;color:#33433b}.cp p{margin:0 0 10px}.cp h4{margin:14px 0 6px;font-size:13px;color:#0d6b45;text-transform:uppercase;letter-spacing:.06em}
.gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin:6px 0 10px}
.bx{border:1px solid #e3e9e5;border-top:4px solid var(--c,#00853F);border-radius:10px;padding:10px 12px;background:#fbfdfc}.bx b{display:block;font-size:14px;color:#1d2a23}.bx small{display:block;font-size:11px;font-weight:700;color:var(--c,#00853F);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}.bx span{font-size:13px}
ol.el{margin:4px 0 10px;padding-left:20px}ol.el li{margin:4px 0}
.ck{list-style:none;margin:6px 0;padding:0;display:flex;flex-direction:column;gap:8px}.ck li{display:flex;gap:10px;align-items:flex-start;background:#f4f8f6;border-radius:10px;padding:10px 12px}.ck .p{flex:none;width:26px;height:26px;border-radius:50%;background:#00853F;color:#fff;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center}
dl{margin:4px 0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px}dt{font-weight:700;color:#1d2a23}dd{margin:0}
.fr{background:#0b3d2a;color:#fff;border-radius:12px;padding:16px 20px;font-size:15px;font-weight:600;line-height:1.5}.fr small{display:block;margin-top:6px;font-size:11px;font-weight:700;color:#FFC800;letter-spacing:.08em;text-transform:uppercase}
.ct{font-size:13px;line-height:1.6}.ct a{color:#0d6b45;font-weight:700}
.n{font-size:12px;color:#6b7a72;margin:0 4px}
@media (max-width:620px){body{padding:6px;gap:8px}.ban{padding:12px 14px;gap:10px;border-radius:12px}.ban::after{inset:4px}.lg{width:40px;height:40px;border-radius:10px}.lg img{width:32px}.org{display:none}.ban h1{font-size:18px}.sub{font-size:11.5px}
summary{padding:11px 12px;gap:9px}.st{font-size:14px}.nu{width:26px;height:26px}.cp{padding:0 12px 14px 12px;font-size:13.5px}dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:6px}.nav{display:none}}'''
CHEV='<svg class="ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
secs=[]
def S(id,cor,tit,corpo,aberto=False):
    secs.append((id,tit));n=len(secs)
    return '<details id="%s" style="--k:%s"%s><summary><span class="nu">%02d</span><span class="st">%s</span>%s</summary><div class="cp">%s</div></details>'%(id,cor,' open' if aberto else '',n,tit,CHEV,corpo)
def bx(c,sm,b,t): return '<div class="bx" style="--c:%s"><small>%s</small><b>%s</b><span>%s</span></div>'%(c,sm,b,t)
H=[]
H.append(S('bem-vindo','#00853F','Seja bem-vindo(a)','''<p>Ao entrar para o GEPA, você se junta a milhões de voluntários no mundo todo que trabalham para deixar o mundo um pouco melhor do que o encontraram.</p>
<p>O voluntariado no Escotismo é uma via de mão dupla: enquanto você ajuda crianças, adolescentes e jovens a se desenvolver, você também aprende coisas novas, vive aventuras e faz amizades para a vida toda.</p>
<p>Obrigado pelo seu tempo, pela sua disposição e pela sua energia. Agora você faz parte desta jornada.</p>''',True))
H.append(S('escotismo','#0072BB','O que é o Escotismo','''<p>O Escotismo é um movimento de educação não formal para jovens, voluntário e sem ligação com partidos políticos. O propósito é ajudar cada jovem a assumir o próprio desenvolvimento e alcançar todo o seu potencial: físico, intelectual, social, afetivo, de caráter e espiritual.</p>
<h4>O Método Escoteiro</h4><p>É a ferramenta que cria as oportunidades para o jovem ser protagonista do próprio desenvolvimento. São 8 elementos, todos igualmente importantes, que funcionam juntos:</p>
<ol class="el"><li><b>Promessa e Lei Escoteira:</b> o compromisso voluntário de viver com valores em comum.</li>
<li><b>Aprender fazendo:</b> educação pela prática, pela experiência e pela solução de problemas.</li>
<li><b>Progressão pessoal:</b> desafios contínuos, do tamanho da maturidade de cada jovem.</li>
<li><b>Sistema de equipes:</b> pequenos grupos que ensinam liderança, cooperação, democracia e autonomia.</li>
<li><b>Suporte do adulto:</b> o voluntário facilita o aprendizado e garante a segurança, sem tirar o protagonismo do jovem.</li>
<li><b>Marco simbólico:</b> temas e histórias que estimulam a imaginação, próprios de cada faixa etária.</li>
<li><b>Natureza:</b> o ambiente natural como cenário privilegiado das atividades.</li>
<li><b>Envolvimento comunitário:</b> ações de serviço que formam cidadania e ligam o jovem às necessidades da comunidade.</li></ol>'''))
H.append(S('historia','#B07800','A história do GEPA','''<p>O Grupo Escoteiro Padre Anchieta foi fundado em <b>1953</b>, em Botucatu. São mais de 70 anos de descobertas, acampamentos e ação na comunidade.</p>
<p>Ao longo dessas décadas, o GEPA ajudou a formar gerações de "melhores cidadãos" pela prática do Escotismo. Cada nó, cada fogueira e cada atividade, na sede ou ao ar livre, faz parte de uma história que agora você também ajuda a escrever.</p>'''))
H.append(S('ramos','#E74E0F','Os ramos (faixas etárias)','''<p>O Movimento é dividido em seções de acordo com a idade. Cada ramo tem uma ênfase própria:</p><div class="gr">'''+
 bx('#E74E0F','5 a 6 anos · Ninhada','Ramo Filhotes','Brincar e conviver: atividades lúdicas e simples, convivência afetiva, partilha e primeiros contatos com a vida ao ar livre. Lema: "Viver juntos". É a seção mais nova do grupo.')+
 bx('#B07800','6 anos e meio a 10 · Alcateia','Ramo Lobinho','Integração social e vida em família: empatia, imaginação, socialização e trabalho em grupo. Lema: "Melhor possível".')+
 bx('#00853F','11 a 14 anos · Tropa Escoteira','Ramo Escoteiro','Autonomia e vida ao ar livre: autoconfiança, natureza, habilidades manuais e trabalho em patrulhas. Lema: "Sempre alerta".')+
 bx('#8B1538','15 a 17 anos · Tropa Sênior','Ramo Sênior','Superação de desafios e autoconhecimento: limites físicos e intelectuais, liderança e jornadas desafiadoras. Lema: "Sempre alerta".')+
 bx('#D7262F','18 a 21 anos · Clã','Ramo Pioneiro','Projeto de vida e cidadania ativa: serviço à comunidade e planejamento da vida adulta. Lema: "Servir".')+'</div>'))
H.append(S('adulto','#004B8D','Como o adulto atua no grupo','''<p>Há dois caminhos principais para o voluntário adulto no grupo (a UEL, Unidade Escoteira Local):</p><div class="gr">'''+
 bx('#00853F','Atuação com o jovem','Escotista','Chefes e assistentes de seção (Ninhada, Alcateia, Tropa Escoteira, Tropa Sênior e Clã). Planejam e aplicam as atividades com as crianças e os jovens.')+
 bx('#004B8D','Atuação administrativa','Dirigente','Cuidam dos bastidores: finanças, secretaria, manutenção da sede, eventos e apoio institucional, para que os escotistas façam um bom trabalho.')+'''</div>
<h4>O ciclo de vida do adulto</h4><p>É o mapa que garante que nenhum voluntário fique sem rumo. Tem quatro fases:</p><div class="gr">'''+
 bx('#0072BB','Fase 1','Captação e admissão','Conhecer o seu perfil, preferências e tempo disponível, para você ficar na função em que vai se sentir mais realizado.')+
 bx('#0072BB','Fase 2','Desempenho na tarefa','Mão na massa: planejar atividades, participar dos sábados no grupo e ganhar experiência prática.')+
 bx('#0072BB','Fase 3','Acompanhamento','O seu APF tira dúvidas, apoia você no Método Escoteiro e ajuda a traçar suas metas de aprendizagem.')+
 bx('#0072BB','Fase 4','Reconhecimento e decisão de futuro','Condecorações, elogios e distintivos. De tempos em tempos, avaliamos juntos a jornada: renovar a função, novos desafios em outro ramo ou outras funções.')+'</div>'))
H.append(S('formacao','#00853F','Sua formação','''<p>Você não precisa saber tudo para começar. Os Escoteiros do Brasil têm um sistema de formação contínua, pensado para você desenvolver as competências aos poucos, com segurança e acolhimento.</p>
<p>A formação segue a sua função: <b>Linha Escotista</b> ou <b>Linha Dirigente</b>. Desde o início você tem um <b>APF (Assessor Pessoal de Formação)</b>, um adulto experiente que orienta o seu Plano Pessoal de Formação.</p><div class="gr">'''+
 bx('#00853F','Nível 1','Preliminar','O ponto de partida obrigatório: fundamentos do Escotismo, desenvolvimento dos jovens e funcionamento de um grupo. Presencial (um fim de semana) ou on-line (cerca de 5 semanas no Campo Escola Virtual), sempre com tarefas acompanhadas pelo APF.')+
 bx('#0072BB','Nível 2','Intermediário','Aprofundamento na sua função. Escotistas estudam o seu ramo, reuniões e acampamentos; dirigentes, gestão, legislação e ferramentas institucionais. Curso presencial e tarefas práticas no grupo com o APF.')+
 bx('#B07800','Nível 3','Avançado','O nível máximo: liderança, inteligência emocional e planejamento estratégico. Curso presencial intensivo e um projeto prático no grupo. Ao concluir, o adulto recebe a Insígnia de Madeira, com o lenço de Gilwell e as contas de madeira.')+'</div>'))
H.append(S('esperamos','#8B1538','O que esperamos de você','''<div class="gr">'''+
 bx('#FFC800','Alegria','Espírito jovem','O Escotismo é um "jogo alegre". Traga sua energia e disposição para aprender brincando e se aventurar com os jovens.')+
 bx('#00853F','Conduta','Exemplo pessoal','Para os jovens, o adulto é um modelo. Agir com ética, empatia e respeito é fundamental.')+
 bx('#D7262F','Proteção','Segurança em primeiro lugar','A proteção das crianças e dos adolescentes é prioridade absoluta. Faça o curso de Proteção Infantojuvenil logo no começo.')+'</div>'))
H.append(S('primeiros-passos','#00853F','Meus primeiros passos','''<p>A ordem recomendada para as primeiras semanas:</p><ul class="ck">
<li><span class="p">1</span><span><b>Curso de Proteção Infantojuvenil.</b> On-line e gratuito, na plataforma de cursos (EAD) dos Escoteiros do Brasil. É rápido, essencial para a segurança de todos e precisa estar concluído antes de qualquer atividade direta com os jovens.</span></li>
<li><span class="p">2</span><span><b>Cadastro no Paxtu.</b> O Paxtu é o sistema oficial dos Escoteiros do Brasil. A secretaria do GEPA faz o seu cadastro para o seu registro ficar ativo.</span></li>
<li><span class="p">3</span><span><b>Definição do seu APF.</b> A Gestão de Adultos do GEPA indica o seu Assessor Pessoal de Formação, que orienta seus primeiros passos e cursos.</span></li>
<li><span class="p">4</span><span><b>Roupa e uniforme.</b> No começo, venha com roupa confortável para atividade ao ar livre (calça jeans ou moletom, camiseta e tênis). O momento de adquirir o lenço do grupo e o uniforme oficial é combinado com a chefia da sua seção.</span></li></ul>'''))
H.append(S('dicionario','#0072BB','Pequeno dicionário escoteiro','''<p>Algumas palavras que você vai ouvir nas reuniões:</p><dl>
<dt>UEL</dt><dd>Unidade Escoteira Local: o nosso grupo, o GEPA.</dd>
<dt>Ninhada</dt><dd>A seção dos Filhotes.</dd>
<dt>Alcateia</dt><dd>A seção dos Lobinhos.</dd>
<dt>Matilha</dt><dd>Pequeno grupo de lobinhos (geralmente de 4 a 6), identificado por uma cor: Matilha Preta, Cinza, Branca e outras.</dd>
<dt>Primo e Segundo</dt><dd>O lobinho que lidera a Matilha e o que o ajuda.</dd>
<dt>Tropa</dt><dd>A seção do Ramo Escoteiro (Tropa Escoteira) ou do Ramo Sênior (Tropa Sênior).</dd>
<dt>Patrulha</dt><dd>Pequeno grupo de jovens dos Ramos Escoteiro e Sênior, que se organiza com autonomia.</dd>
<dt>Monitor e Submonitor</dt><dd>O jovem eleito pelos companheiros para coordenar a Patrulha, e o seu braço direito.</dd>
<dt>Clã</dt><dd>A seção dos Pioneiros.</dd>
<dt>Chefe</dt><dd>Forma carinhosa e respeitosa como jovens e voluntários chamam os escotistas.</dd>
<dt>APF</dt><dd>Assessor Pessoal de Formação: o adulto experiente que acompanha a sua formação.</dd>
<dt>IBOA</dt><dd>Inspeção, Bandeira, Oração e Avisos: a abertura e o encerramento das atividades de sábado.</dd>
<dt>Promessa</dt><dd>O compromisso voluntário que marca a entrada de alguém no Movimento, jovem ou adulto.</dd>
<dt>Fogo de Conselho</dt><dd>Cerimônia tradicional à noite, ao redor da fogueira, com canções, esquetes e reflexões.</dd>
<dt>Paxtu</dt><dd>O sistema oficial de registro dos Escoteiros do Brasil.</dd></dl>'''))
nav='<div class="nav">'+''.join('<button type="button" data-a="%s">%s</button>'%(i,t) for i,t in secs)+'<button type="button" id="todos">Abrir tudo</button></div>'
JS='''<script>(function(){var b=document.querySelectorAll('.nav button[data-a]');for(var i=0;i<b.length;i++){b[i].onclick=function(){var d=document.getElementById(this.getAttribute('data-a'));d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'});};}
var t=document.getElementById('todos');t.onclick=function(){var ds=document.querySelectorAll('details'),ab=t.textContent==='Abrir tudo';for(var i=0;i<ds.length;i++)ds[i].open=ab;t.textContent=ab?'Fechar tudo':'Abrir tudo';};})();</script>'''
fim='''<div class="fr">Deixe o mundo um pouco melhor do que o encontrou.<small>Baden-Powell, fundador do Escotismo</small></div>
<div class="ct"><b>Grupo Escoteiro Padre Anchieta 27/SP</b><br>R. Vitória Régia, 191, Vila Paraíso, Botucatu/SP, 18607-730<br>Celular: (14) 99892-2333 · Instagram: <a href="https://www.instagram.com/gepa_27/" target="_blank" rel="noopener">@gepa_27</a></div>'''
html=('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&display=swap" rel="stylesheet"><style>'+CSS2+'</style></head><body>'
 '<div class="ban"><div class="lg"><img src="'+LOGO+'" alt="Logo do GEPA"></div><div><div class="org">GRUPO ESCOTEIRO PADRE ANCHIETA · 27/SP · BOTUCATU</div><h1>CARTILHA DE <em>BOAS-VINDAS</em></h1><div class="sub">Para o adulto voluntário que está chegando ao GEPA. Toque em cada tema para abrir.</div></div></div>'
 +nav+''.join(H)+fim+JS+'</body></html>')
open('cartilha.html','w').write(html);print(len(html))
