import base64,io,re
from PIL import Image
D='/tmp/cimg2/'
def jpg(f,w,mask=None,q=72):
    im=Image.open(D+f).convert('RGB')
    if mask:
        m=Image.open(D+mask).convert('L').resize(im.size);bg=Image.new('RGB',im.size,'white');bg.paste(im,mask=m);im=bg
    im.thumbnail((w,w*2));b=io.BytesIO();im.save(b,'JPEG',quality=q,optimize=True,progressive=True)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def png(f,w,mask=None):
    im=Image.open(D+f).convert('RGBA')
    if mask: im.putalpha(Image.open(D+mask).convert('L').resize(im.size))
    im.thumbnail((w,w*2));b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
IM={'__F_GRUPO__':jpg('im-003.png',900),'__F_HIST__':jpg('im-004.png',900),'__F_BP__':png('im-006.png',260,'im-007.png'),
 '__F_ADULTOS__':jpg('im-008.png',900),'__F_IM__':jpg('im-009.png',520,'im-010.png'),'__F_ALEGRIA__':jpg('im-011.png',900)}
for k in range(5): IM['__R%d__'%k]=png('L%d.png'%k,150)
CAPA=jpg('im-000.png',800,q=70)
c=open('cart_conteudo.html').read()
for k,v in IM.items(): c=c.replace(k,v)
m=open('modelo.html').read()
m=m.replace('Guia dos Painéis do GEPA','Cartilha de Boas-Vindas do GEPA').replace('Guia dos Painéis · GEPA 27/SP','Cartilha de Boas-Vindas · GEPA 27/SP')
a=m.index('var PARTES={');b=m.index('var PAGS=')
m=m[:a]+'''var PARTES={
 inicio:{g:'Abertura',aba:'INÍCIO',c:'#00853F'},
 escotismo:{g:'Parte I · O Escotismo e o GEPA',aba:'ESCOTISMO',c:'#0072BB'},
 ramos:{g:'Parte II · Os ramos',aba:'RAMOS',c:'#E74E0F'},
 adulto:{g:'Parte III · O adulto voluntário',aba:'ADULTO',c:'#00853F'},
 passos:{g:'Parte IV · Primeiros passos',aba:'PASSOS',c:'#8B1538'},
 dicionario:{g:'Parte V · Dicionário escoteiro',aba:'DICIONÁRIO',c:'#B07800'}};
'''+m[b:]
m=m.replace('GUIA DE USO E FICHA TÉCNICA','CARTILHA DO ADULTO VOLUNTÁRIO')
m=re.sub(r"'<h1>GUIA DOS <em>PAINÉIS</em><br>DO GEPA</h1><div class=\"subt\">.*?</div></div>'","'<h1>CARTILHA DE<br><em>BOAS-VINDAS</em></h1><div class=\"subt\">Para o adulto voluntário que está chegando ao GEPA:<br>o Escotismo, os ramos, a formação e os primeiros passos</div></div>'",m,flags=re.S)
m=m.replace("<span>Versão de 09/12/2026 (4ª Feira)</span><span>Use sempre a conta @escoteiros.org.br</span>","<span>\"Mais escoteiros, melhores cidadãos!\"</span><span>Botucatu/SP · desde 1953</span>")
m=m.replace("function capa(){var pg=el('div','pg capa');","function capa(){var pg=el('div','pg capa');pg.style.backgroundImage='linear-gradient(180deg,rgba(11,61,42,.55) 0%,rgba(0,58,40,.82) 45%,rgba(0,40,70,.96) 100%),url('+CAPAIMG+')';pg.style.backgroundSize='cover';pg.style.backgroundPosition='center top';")
m=m.replace("var EDICAO=","var CAPAIMG='';var EDICAO=")
m=m.replace("function capa(){","function capa(){CAPAIMG=document.getElementById('capaimg').src;",1)
m=m.replace('<div id="src">','<img id="capaimg" alt="" style="display:none" src="'+CAPA+'"><div id="src">',1)
m=re.sub(r"var EDICAO='[^']*'","var EDICAO='Edição 2026 · 09/12/2026 (4ª Feira)'",m)
m=m.replace('<title>Guia dos Painéis do GEPA</title>','<title>Cartilha de Boas-Vindas do GEPA</title>')
m=m.replace('<span class="o">GEPA 27/SP · GUIA DE USO</span><h1>GUIA DOS <em>PAINÉIS</em></h1><span class="s">Adulto, Ninhadas, Loja, Caça ao Tesouro e Biblioteca</span><br><span class="b">Abrir o guia →</span>','<span class="o">GEPA 27/SP · ADULTO VOLUNTÁRIO</span><h1>CARTILHA DE <em>BOAS-VINDAS</em></h1><span class="s">Escotismo, ramos, formação e primeiros passos</span><br><span class="b">Abrir a cartilha →</span>')
m=m.replace('https://script.google.com/a/macros/escoteiros.org.br/s/AKfycbz3KN2JWOr2t3Zug9xt8Kc4WbRiKGFVyME429Kjt5NR73OiM9cDWLe1-8QOwbVp8YWsPg/exec?p=guia" target','https://script.google.com/macros/s/AKfycbyajLJBuXsH5IMS9GPwBaxywilEfdmN0uC4pGzrmpBrRCeLJtRXxYMvAJxl2i9o9kCaYQ/exec?p=cartilha" target')
CSS='''
.bd .foto{display:block;width:100%;height:230px;object-fit:cover;border-radius:12px;margin:2px 0 14px;box-shadow:0 6px 18px rgba(0,0,0,.12)}
.bd .foto.alta{height:300px}.bd .foto.meia{width:46%;height:190px;margin:0}
.bd .lado{display:flex;gap:16px;align-items:center;margin-bottom:8px}.bd .lado>div{flex:1}
.bd img.bp{width:150px;flex:none}
.bd .chips{display:flex;flex-wrap:wrap;gap:6px}.bd .chips span{background:#e7f2fb;color:#0a5a92;font-weight:700;font-size:11.5px;border-radius:999px;padding:5px 11px}
.bd .metodo,.bd .ciclo{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}
.bd .metodo>div,.bd .ciclo>div{position:relative;background:#f6faf8;border:1px solid #e1ebe5;border-radius:10px;padding:10px 12px 10px 46px;font-size:12px;line-height:1.45;color:#44544b}
.bd .metodo i,.bd .ciclo i,.bd .nivel>i,.bd .passo>i{font-style:normal;position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:8px;background:var(--c);color:#fff;font-weight:800;font-size:12.5px;display:flex;align-items:center;justify-content:center}
.bd .metodo b,.bd .ciclo b,.bd .card b,.bd .nivel b,.bd .passo b,.bd .dic b,.bd .destaque b{display:block;color:#1d2a23;font-size:13px;margin-bottom:2px}
.bd .ciclo>div{background:#fff;border-top:3px solid var(--c)}
.bd .duas{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 12px}.bd .tres{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}
.bd .card{background:#fff;border:1px solid #e1ebe5;border-top:4px solid var(--k);border-radius:10px;padding:11px 13px;font-size:12px;line-height:1.45;color:#44544b}
.bd .card small{display:block;font-size:9.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--k)}.bd .card.grande b{font-size:18px;color:var(--k)}
.bd .citacao{margin:14px 0 4px;background:#1f2622;color:#FFC800;border-radius:12px;padding:16px 20px;font-size:17px;font-weight:800;line-height:1.3;text-transform:uppercase;letter-spacing:.01em}
.bd .citacao small{display:block;margin-top:6px;color:#fff;font-size:10px;letter-spacing:.12em;opacity:.8}
.bd .marco{display:flex;align-items:center;gap:14px;margin:0 0 10px}.bd .marco b{font-size:40px;font-weight:800;color:var(--c);line-height:1}.bd .marco span{font-size:13px;font-weight:600;color:#44544b}
.bd .ramo{display:flex;gap:14px;align-items:center;background:#fff;border:1px solid #e6ece8;border-left:6px solid var(--k);border-radius:12px;padding:10px 14px;margin:0 0 9px}
.bd .ramo img{width:86px;height:86px;object-fit:contain;flex:none}
.bd .ramo small{display:block;font-size:9.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--k)}
.bd .ramo b{display:block;font-size:16px;color:#1d2a23;margin:1px 0 2px}.bd .ramo span{display:block;font-size:12px;line-height:1.45;color:#44544b}.bd .ramo span em{font-style:normal;font-weight:700;color:#1d2a23}
.bd .ramo u{display:inline-block;text-decoration:none;margin-top:5px;background:color-mix(in srgb,var(--k) 12%,#fff);color:var(--k);font-weight:800;font-size:11px;border-radius:999px;padding:3px 10px}
.bd .destaque{background:#eef6f1;border-left:4px solid var(--c);border-radius:10px;padding:11px 14px;font-size:12.5px;line-height:1.5;color:#33433b;margin:4px 0 12px}.bd .destaque.ouro{background:#fff6dc;border-left-color:#C98A00;margin:0}
.bd .nivel,.bd .passo{position:relative;display:flex;gap:10px;background:#fff;border:1px solid #e1ebe5;border-radius:10px;padding:10px 12px 10px 50px;font-size:12px;line-height:1.45;color:#44544b;margin:0 0 8px}
.bd .nivel{border-left:5px solid var(--k)}.bd .nivel>i{background:var(--k);top:12px;left:12px}.bd .nivel small{display:block;font-size:10px;font-weight:700;color:var(--k);text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px}
.bd .passo>i{width:30px;height:30px;border-radius:50%;font-size:11px;top:12px;left:10px}
.bd .dic{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}.bd .dic>div{background:#f6faf8;border-radius:8px;padding:8px 10px;font-size:11.5px;line-height:1.4;color:#44544b}.bd .dic b{color:var(--c)}
.bd .errar{position:relative;background:#FFC800;color:#1d2a23;border-radius:12px;padding:13px 16px 13px 60px;font-size:12.5px;line-height:1.5;margin:4px 0 12px}.bd .errar::before{content:"\\270C";position:absolute;left:14px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;background:#1d2a23;color:#FFC800;font-size:17px;display:flex;align-items:center;justify-content:center}.bd .errar b{display:block;font-size:15px;font-weight:800;text-transform:uppercase;margin-bottom:2px}
.bd .contato{margin-top:10px;font-size:11.5px;color:#55635c;line-height:1.5}.bd .contato b{display:block;color:#1d2a23}
#simples .bd .foto{height:auto;max-height:340px}
'''
m=m.replace('#src{display:none}','#src{display:none}'+CSS)
g='data:image/png;base64,'+base64.b64encode(open('gepa.png','rb').read()).decode()
f='data:image/png;base64,'+base64.b64encode(open('filhotes.png','rb').read()).decode()
out=m.replace('__CONTEUDO__',c).replace('__LOGO_GEPA__',g).replace('__LOGO_FILHOTES__',f)
open('Cartilha.html','w').write(out);print(len(out))
