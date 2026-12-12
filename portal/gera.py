import base64,io
from PIL import Image
def b64(p,w):
    im=Image.open(p);im.thumbnail((w,w));b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
LOGO=b64('gepa.png',120); FIL=b64('filhotes.png',64)
SEM='https://script.google.com/a/macros/escoteiros.org.br/s/'
A=SEM+'AKfycbz3KN2JWOr2t3Zug9xt8Kc4WbRiKGFVyME429Kjt5NR73OiM9cDWLe1-8QOwbVp8YWsPg/exec'
N=SEM+'AKfycbwzGauJGiYqW-WtKePZVQVoan5N9dyuq1OESEgVGsSYzcd3y5q3un2O7XYPexo_CnOc3w/exec'
L=SEM+'AKfycbxDimoatoCWUy8yoGTPM3Wcrs4-qnZP11P-JJs16uSJ02ZuBN-ChtkdSkoOc0SjvziLKQ/exec'
C=SEM+'AKfycbzQOX6JifwPTrJwT7EDYGc-qf_SmViNp49HZWFFjvZnwmbhiatlUpZmgGzpFLU8rywm/exec'
F='https://script.google.com/macros/s/AKfycbyajLJBuXsH5IMS9GPwBaxywilEfdmN0uC4pGzrmpBrRCeLJtRXxYMvAJxl2i9o9kCaYQ/exec'
G=A+'?p=guia'; BIB='https://drive.google.com/drive/folders/1jpIz1wyl8QNEM0pXaSFAynRkOGRdOuwM'; DEC='https://guiadecola.com.br/biblioteca-digital/'; PAX='https://paxtu100.escoteiros.org.br'
def ic(path,cor): return '<svg viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">%s</svg>'%(cor,path)
I={'cam':'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
'users':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
'bag':'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
'map':'<path d="M14.1 4.1a2 2 0 0 0-1.8 0L9.2 5.6a2 2 0 0 1-1.8 0L3.4 3.6A1 1 0 0 0 2 4.5v12.4a1 1 0 0 0 .6.9l4.8 2.4a2 2 0 0 0 1.8 0l3.1-1.5a2 2 0 0 1 1.8 0l4.4 2.2a1 1 0 0 0 1.5-.9V7.6a1 1 0 0 0-.6-.9z"/><path d="M15 5.8v15"/><path d="M9 3.2v15"/>',
'book':'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
'folder':'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
'lib':'<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
'flag':'<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
'id':'<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/>'}
SETA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>'
CSS='''*{box-sizing:border-box}html,body{height:100%}
body{margin:0;font-family:Montserrat,Arial,sans-serif;color:#1d2a23;background:linear-gradient(180deg,#f6faf8,#e8f0ec);padding:10px;display:flex;flex-direction:column;gap:14px}
.ban{position:relative;overflow:hidden;border-radius:16px;padding:24px 28px;color:#fff;background:linear-gradient(150deg,#0b3d2a 0%,#00602f 45%,#003a6b 100%);display:flex;align-items:center;gap:20px;box-shadow:0 10px 30px rgba(10,40,25,.18);flex:none}
.ban::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:34px 34px}
.ban::after{content:"";position:absolute;inset:10px;border:1px solid rgba(255,255,255,.18);border-radius:10px;pointer-events:none}
.ban>*{position:relative}.lg{width:76px;height:76px;border-radius:16px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 6px 18px rgba(0,0,0,.25)}.lg img{width:60px}
.org{font-size:10.5px;font-weight:800;letter-spacing:.13em;opacity:.85}
.ban h1{margin:4px 0 4px;font-size:30px;line-height:1.05;font-weight:800;letter-spacing:-.01em}.ban h1 em{font-style:normal;color:#FFC800}
.sub{font-size:13px;opacity:.88}.tag{margin-left:auto;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:7px 13px;font-size:11px;font-weight:700;white-space:nowrap}
.sec{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#00853F;margin:2px 4px -6px}
.g{display:grid;grid-template-columns:1fr;gap:10px}
.c{display:flex;gap:14px;align-items:flex-start;text-decoration:none;color:inherit;background:#fff;border:1px solid #e3e9e5;border-left:5px solid var(--k);border-radius:12px;padding:16px 18px;transition:box-shadow .15s,transform .15s}
.c.w{grid-column:1/-1}.c:hover{box-shadow:0 8px 22px rgba(0,60,30,.13);transform:translateY(-2px)}.c:focus-visible{outline:3px solid #0072BB;outline-offset:2px}
.i{width:44px;height:44px;border-radius:12px;background:color-mix(in srgb,var(--k) 11%,#fff);display:flex;align-items:center;justify-content:center;flex:none}.i svg{width:24px;height:24px}.i img{width:30px}
.x{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.r{font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--k)}.t{font-size:17px;font-weight:700}.d{font-size:13px;color:#55635c;line-height:1.45}
.a{align-self:flex-start;margin-top:6px;display:inline-flex;align-items:center;gap:6px;background:#f0f3f1;color:#33433b;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700}.a svg{width:14px;height:14px;color:var(--k)}
.ls{display:flex;gap:8px;flex-wrap:wrap}.l{text-decoration:none;color:#0d6b45;background:#fff;border:1px solid #cfe1d6;border-radius:999px;padding:7px 14px;font-size:12.5px;font-weight:700}.l:hover{background:#eef6f1}
.n{font-size:12px;color:#6b7a72;margin:0 4px}
@media (max-width:620px){body{height:100vh;overflow:hidden;padding:5px;gap:5px}
.ban{padding:7px 10px;border-radius:10px;gap:8px}.ban::after{inset:3px;border-radius:7px}.lg{width:30px;height:30px;border-radius:8px}.lg img{width:24px}
.org,.sub,.tag,.sec,.n{display:none}.d{font-size:11px;line-height:1.3}.ban h1{font-size:14px;margin:0}
.g{flex:1;min-height:0;grid-template-columns:1fr;grid-auto-rows:1fr;gap:5px}
.c{padding:6px 8px;gap:6px;border-radius:9px;border-left-width:4px;align-items:center;overflow:hidden}.i{width:26px;height:26px;border-radius:7px}.i svg{width:16px;height:16px}.i img{width:20px}
.r{font-size:8px}.t{font-size:12px;line-height:1.15}.a{margin-top:2px;padding:2px 6px;font-size:9.5px;border-radius:6px}.a svg{width:10px;height:10px}
.ls{flex-wrap:nowrap;overflow-x:auto;gap:4px;scrollbar-width:none;flex:none}.ls::-webkit-scrollbar{display:none}.l{white-space:nowrap;font-size:10px;padding:3px 9px}}
@media (max-width:620px) and (max-height:210px){.i,.r{display:none}}'''
def card(url,cor,icone,rot,tit,desc,acao):
    return '<a class="c" href="%s" target="_blank" rel="noopener" style="--k:%s"><span class="i">%s</span><span class="x"><span class="r">%s</span><span class="t">%s</span><span class="d">%s</span><span class="a">%s %s</span></span></a>'%(url,cor,icone,rot,tit,desc,acao,SETA)
def pagina(h1,sub,sec,cards,links,nota):
    return ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&display=swap" rel="stylesheet"><style>'+CSS+'</style></head><body>'
     '<div class="ban"><div class="lg"><img src="'+LOGO+'" alt="Logo do GEPA"></div><div><div class="org">GRUPO ESCOTEIRO PADRE ANCHIETA · 27/SP · BOTUCATU</div><h1>'+h1+'</h1><div class="sub">'+sub+'</div></div><div class="tag">Use a conta @escoteiros.org.br</div></div>'
     '<div class="sec">'+sec+'</div><div class="g">'+''.join(cards)+'</div>'+
     ('<div class="ls">'+''.join('<a class="l" href="%s" target="_blank" rel="noopener">%s</a>'%x for x in links)+'</div>' if links else '')+
     '<p class="n">'+nota+'</p></body></html>')
ini=pagina('PAINÉIS DO <em>GEPA</em>','Todos os painéis do grupo em um só lugar','Painéis',[
 card(A,'#00853F',ic(I['users'],'#00853F'),'Painel','Adulto Voluntário','Formação, acompanhamento, certificados e calendário do grupo.','Abrir painel'),
 card(A+'?p=secoes','#004B8D',ic(I['flag'],'#004B8D'),'Painel','Seções','Progressão do programa novo, registros e verba CMDCA de cada seção.','Abrir painel'),
 card(L,'#0072BB',ic(I['bag'],'#0072BB'),'Painel','Loja','Vendas, estoque, encomendas e notas fiscais.','Abrir painel'),
 card(C,'#B07800',ic(I['map'],'#B07800'),'Painel','Caça ao Tesouro','Gerador de caças e jogos por ramo e nível.','Abrir painel'),
 card(F,'#8B1538',ic(I['cam'],'#8B1538'),'Site','Fotos do GEPA','Álbuns das atividades para associados e famílias. Entra com o registro ou o e-mail cadastrado.','Abrir fotos').replace('class="c"','class="c w"',1)],
 [(G,'Guia dos painéis'),(BIB,'Biblioteca UEB'),(PAX,'Paxtu'),(DEC,'Biblioteca Digital Guia Decola')],'Os painéis abrem em uma nova aba.')
doc=pagina('DOCUMENTOS E <em>CONSULTAS</em>','Guias, documentos oficiais e sistemas dos Escoteiros do Brasil','Onde consultar',[
 card(G,'#00853F',ic(I['book'],'#00853F'),'Guia','Guia dos painéis','Como usar o Adulto, as Ninhadas, a Loja, a Caça ao Tesouro, a Biblioteca e as Fotos.','Abrir guia'),
 card(BIB,'#004B8D',ic(I['folder'],'#004B8D'),'Drive do grupo','Biblioteca UEB','Cópia dos documentos oficiais, separados por tipo.','Abrir no Drive'),
 card(DEC,'#B07800',ic(I['lib'],'#B07800'),'Site oficial','Guia Decola','Biblioteca Digital com o catálogo completo de documentos.','Abrir site'),
 card(PAX,'#E74E0F',ic(I['id'],'#E74E0F'),'Sistema oficial','Paxtu','Registro, cadastro, atividades e progressão.','Entrar')],
 [],'Os links abrem em uma nova aba.')
open('inicio.html','w').write(ini);open('documentos.html','w').write(doc);print(len(ini),len(doc))
