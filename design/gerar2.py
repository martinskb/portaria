I = {
 'box':"<svg viewBox='0 0 24 24'><path d='M12 3 20 7.5v9L12 21l-8-4.5v-9z'/><path d='M4 7.5 12 12l8-4.5M12 12v9'/></svg>",
 'cam':"<svg viewBox='0 0 24 24'><path d='M4 8h3l2-2.5h6L17 8h3v11H4z'/><circle cx='12' cy='13' r='3.5'/></svg>",
 'clock':"<svg viewBox='0 0 24 24'><circle cx='12' cy='12' r='8.5'/><path d='M12 7v5l3 2'/></svg>",
 'grid':"<svg viewBox='0 0 24 24'><rect x='4' y='4' width='7' height='7' rx='1.5'/><rect x='13' y='4' width='7' height='7' rx='1.5'/><rect x='4' y='13' width='7' height='7' rx='1.5'/><rect x='13' y='13' width='7' height='7' rx='1.5'/></svg>",
 'plus':"<svg viewBox='0 0 24 24'><path d='M12 5v14M5 12h14'/></svg>",
 'back':"<svg viewBox='0 0 24 24'><path d='M15 5l-7 7 7 7'/></svg>",
 'check':"<svg viewBox='0 0 24 24'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>",
 'search':"<svg viewBox='0 0 24 24'><circle cx='11' cy='11' r='6.5'/><path d='M16 16l4 4'/></svg>",
 'sheet':"<svg viewBox='0 0 24 24'><path d='M6 3h9l4 4v14H6z'/><path d='M9 12h7M9 16h7'/></svg>",
}
def ic(n): return f"<i class='ic'>{I[n]}</i>"
CSS = """
*{box-sizing:border-box}body{margin:0;font:18px/1.35 system-ui,'Segoe UI',Roboto,sans-serif;color:#0f2a33;background:linear-gradient(135deg,#e6eff2,#dcf0ec)}
ul{list-style:none;margin:0;padding:0}h1,h2,h3,p{margin:0}
.ic{display:inline-grid;width:24px;height:24px}.ic svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
:root{--pri:#17606f;--deep:#0d4a47;--coral:#f4795b;--mut:#6b8088;--card:#fff;--line:#e3ecef}
@keyframes subir{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes pop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
@keyframes cresce{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.anim{animation:subir .45s cubic-bezier(.2,.8,.2,1) both}
li.anim:nth-child(1),.d1{animation-delay:.05s}li.anim:nth-child(2),.d2{animation-delay:.12s}li.anim:nth-child(3),.d3{animation-delay:.19s}li.anim:nth-child(4),.d4{animation-delay:.26s}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;height:60px;border-radius:18px;border:0;font:700 1.05rem inherit;font-family:inherit;color:#fff;background:var(--pri);transition:transform .15s,box-shadow .2s}
.btn:active{transform:scale(.97)}.btn.coral{background:var(--coral);box-shadow:0 10px 22px rgba(244,121,91,.35)}.btn.verde{background:#1f9d5c;box-shadow:0 10px 22px rgba(31,157,92,.3)}
.card{background:var(--card);border-radius:22px;box-shadow:0 2px 14px rgba(23,96,111,.08);transition:transform .2s,box-shadow .2s}.card:hover{transform:translateY(-3px);box-shadow:0 10px 26px rgba(23,96,111,.14)}
.pill{display:inline-block;font-size:.72rem;font-weight:700;padding:5px 11px;border-radius:99px;white-space:nowrap}
.p-pend{background:#fde4dc;color:#c2410c}.p-ok{background:#dcf5e7;color:#1f8a4c}
.tile{width:68px;height:68px;border-radius:18px;display:grid;place-items:center;flex:none;color:var(--pri);background:linear-gradient(135deg,#d9eef0,#eaf6f3)}.tile .ic{width:34px;height:34px}
.tile.t2{background:linear-gradient(135deg,#ffe9df,#fff4ee);color:#d9622f}.tile.t3{background:linear-gradient(135deg,#e5e7ff,#f1f1ff);color:#5058c9}
.item{display:flex;align-items:center;gap:14px;padding:14px}.item .tx{flex:1;min-width:0;display:flex;flex-direction:column}.item b{font-size:1.35rem;letter-spacing:.01em}.item small{color:var(--mut);font-size:.8rem}
.seg{display:flex;background:#fff;border-radius:99px;padding:5px;box-shadow:0 2px 12px rgba(23,96,111,.08)}.seg span{flex:1;text-align:center;padding:12px 4px;border-radius:99px;font-weight:600;color:var(--mut);font-size:.88rem;transition:background .25s,color .25s}.seg span.on{background:var(--pri);color:#fff}.seg em{font-style:normal;font-size:.75rem;margin-left:5px;background:rgba(0,0,0,.08);border-radius:99px;padding:1px 7px}.seg .on em{background:rgba(255,255,255,.22)}
.stat{padding:16px;display:flex;flex-direction:column;gap:2px}.stat small{color:var(--mut);font-size:.8rem}.stat b{font-size:2rem;line-height:1.1}
.in{display:flex;flex-direction:column;gap:6px}.in label{font-weight:600;font-size:.85rem;color:#33505a}.in div{height:56px;border-radius:16px;background:#fff;border:2px solid var(--line);padding:0 16px;display:flex;align-items:center;color:#9bb0b7;transition:border-color .2s}.in div.v{color:#0f2a33}
.tl{display:flex;flex-direction:column;gap:0}.tl div{display:flex;gap:14px;position:relative;padding-bottom:18px}.tl div:last-child{padding-bottom:0}.tl div:before{content:'';position:absolute;left:13px;top:28px;bottom:0;width:2px;background:var(--line);transform-origin:top;animation:cresce .6s .3s both}.tl div:last-child:before{display:none}
.tl .dot{width:28px;height:28px;border-radius:50%;background:var(--pri);color:#fff;display:grid;place-items:center;flex:none;animation:pop .4s both}.tl .dot .ic{width:16px;height:16px;stroke-width:3}.tl .dot.w{background:#fff;border:2px solid #c6d6db}.tl small{color:var(--mut)}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
/* mobile */
.m{max-width:430px;margin:0 auto;min-height:100vh;padding:18px 16px 110px;display:flex;flex-direction:column;gap:14px}
.top{display:flex;align-items:center;gap:12px}.top h1{font-size:1.3rem;flex:1}.top p{color:var(--mut);font-size:.85rem}.av{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#17606f,#3aa39b);color:#fff;display:grid;place-items:center;font-weight:700}
.back{width:46px;height:46px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 2px 10px rgba(23,96,111,.1)}
.nav{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;width:calc(100% - 28px);max-width:402px;background:var(--deep);border-radius:26px;display:flex;padding:8px;box-shadow:0 12px 30px rgba(13,74,71,.35)}.nav a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 0;border-radius:20px;color:#9fc9c4;font-size:.72rem;font-weight:600;transition:background .25s,color .25s}.nav a.on{background:#e6f5f2;color:var(--deep)}
.busca{height:56px;border-radius:18px;background:#fff;display:flex;align-items:center;gap:10px;padding:0 16px;color:#8aa0a7;box-shadow:0 2px 12px rgba(23,96,111,.06)}
.dock{position:fixed;left:0;right:0;bottom:0;padding:14px 16px 20px;background:linear-gradient(transparent,#e6f0f1 40%)}.dock .btn{max-width:398px;margin:0 auto}
.foto{height:210px;border-radius:24px;border:2px dashed #9cc3c8;background:linear-gradient(135deg,#eaf6f5,#f4fbfa);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:var(--pri);font-weight:700}.foto .ic{width:54px;height:54px}
.gfoto{height:230px;border-radius:26px;background:linear-gradient(135deg,#e3c493,#c79a5a);display:grid;place-items:center;color:#7a4b17;box-shadow:0 8px 22px rgba(0,0,0,.12)}.gfoto .ic{width:96px;height:96px;stroke-width:1.4}
/* pc */
.shell{max-width:1320px;margin:22px auto;background:#f7fafb;border-radius:36px;box-shadow:0 20px 60px rgba(23,96,111,.15);display:grid;grid-template-columns:240px minmax(0,1fr);overflow:hidden;min-height:760px}
.side{background:#eef4f6;padding:26px 18px;display:flex;flex-direction:column;gap:6px}.side .logo{font-weight:800;font-size:1.25rem;color:var(--pri);display:flex;align-items:center;gap:10px;margin-bottom:22px}.side a{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:14px;color:#46636c;font-weight:600;font-size:.95rem;transition:background .2s,transform .2s}.side a:hover{transform:translateX(3px)}.side a.on{background:#d3e5e8;color:var(--deep)}.side .me{margin-top:auto;display:flex;align-items:center;gap:10px;font-size:.9rem;color:#46636c}
.main{padding:28px 32px;display:flex;flex-direction:column;gap:20px}.hd{display:flex;align-items:center;gap:16px}.hd h1{font-size:1.7rem}.hd p{color:var(--mut);font-size:.95rem}.hd .btn{margin-left:auto;padding:0 26px;height:56px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.cols{display:grid;grid-template-columns:400px minmax(0,1fr);gap:20px;align-items:start}
.dark{background:var(--deep);border-radius:26px;padding:20px;color:#fff;display:flex;flex-direction:column;gap:10px}.dark h3{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}.dark h3 small{color:#9fc9c4;font-weight:500}
.dark .row{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;transition:background .2s}.dark .row:hover{background:rgba(255,255,255,.08)}.dark .row.sel{background:#dff3ef;color:var(--deep)}.dark .row .tile{width:52px;height:52px;border-radius:14px}.dark .row .tile .ic{width:26px;height:26px}.dark .row b{font-size:1.15rem;display:block}.dark .row small{opacity:.7}.dark .row .pill{margin-left:auto}
.det{padding:24px;display:grid;grid-template-columns:210px minmax(0,1fr);gap:22px}.det .gfoto{height:240px}.det .btn{height:56px;white-space:nowrap;padding:0 18px!important}.det .in div{padding:0 12px}.det h2{font-size:1.7rem}.det .sub{color:var(--mut);margin:2px 0 16px}
"""
def pg(corpo, extra=""): return f"<!doctype html><html lang='pt-BR'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><style>{CSS}{extra}</style>{corpo}</html>"
def nav(on):
    it=[('box','Pendentes'),('cam','Registrar'),('clock','Histórico'),('grid','Admin')]
    return "<div class='nav'>"+"".join(f"<a class='{'on' if t==on else ''}'>{ic(i)}{t}</a>" for i,t in it)+"</div>"
ITENS=[("A-101","Maria Souza","Mercado Livre","14:20 hoje",""),("B-204","João Pereira","Shopee","09:05 ontem","t2"),("A-308","Ana Lima","Correios","16:40 seg","t3"),("B-105","Carlos Mota","TikTok Shop","11:15 sex","")]
def lis(): return "".join(f"<li class='anim'><div class='card item'><div class='tile {t}'>{ic('box')}</div><div class='tx'><div style='display:flex;justify-content:space-between;align-items:center;gap:8px'><b>{a}</b><span class='pill p-pend'>Aguardando</span></div><span>{n}</span><small>{tr} · {h}</small></div></div></li>" for a,n,tr,h,t in ITENS)
pend = pg(f"""<div class='m'><div class='top anim'><div><h1>Olá, Kaio</h1><p>Sexta, 19 de dezembro</p></div><div class='av'>K</div></div>
<div style='display:grid;grid-template-columns:1fr 1fr;gap:12px'><div class='card stat anim d1' style='background:#fff1ec'><small>Aguardando</small><b style='color:#c2410c'>4</b></div><div class='card stat anim d2' style='background:#e8f8ef'><small>Retiradas hoje</small><b style='color:#1f8a4c'>3</b></div></div>
<div class='btn coral anim d2'>{ic('cam')} Chegou uma encomenda</div>
<div class='seg anim d3'><span class='on'>Pendentes<em>4</em></span><span>Retiradas</span><span>Todas</span></div>
<div class='busca anim d3'>{ic('search')} Buscar nome ou apartamento</div><ul style='display:flex;flex-direction:column;gap:12px'>{lis()}</ul></div>{nav('Pendentes')}""")
def campo(l,v,ph): return f"<div class='in anim'><label>{l}</label><div class='{'v' if v else ''}'>{v or ph}</div></div>"
reg = pg(f"""<div class='m'><div class='top anim'><div class='back'>{ic('back')}</div><h1>Nova encomenda</h1></div>
<div class='foto anim d1'>{ic('cam')}<span>Abrir câmera</span></div>
{campo('Apartamento','A-101','Ex.: A-101')}{campo('Para quem é','Maria Souza','Nome do morador')}{campo('Transportadora (opcional)','Mercado Livre','Mercado Livre, Shopee…')}{campo('Observação (opcional)','','Ex.: caixa grande')}</div>
<div class='dock'><div class='btn'>{ic('check')} Registrar chegada</div></div>""")
det = pg(f"""<div class='m'><div class='top anim'><div class='back'>{ic('back')}</div><h1>A-101 · Maria Souza</h1></div>
<div class='gfoto anim d1'>{ic('box')}</div>
<div class='anim d2' style='display:flex;gap:10px;align-items:center'><span class='pill p-pend'>Aguardando retirada</span><small style='color:#6b8088'>Mercado Livre</small></div>
<div class='card anim d3' style='padding:18px'><div class='tl'><div><span class='dot'>{ic('check')}</span><span>Chegou<br><small>Hoje 14:20 · recebida por Kaio</small></span></div><div><span class='dot w'></span><span>Retirada<br><small>Aguardando</small></span></div></div></div>
<div class='in anim d4'><label>Quem retirou</label><div>Nome de quem retirou</div></div><div class='in anim d4'><label>Apartamento de quem retirou</label><div>Ex.: A-101</div></div></div>
<div class='dock'><div class='btn verde'>{ic('check')} Confirmar retirada</div></div>""")
rows="".join(f"<li class='anim'><div class='row {'sel' if k==0 else ''}'><div class='tile {t}'>{ic('box')}</div><div><b>{a}</b><small>{n} · {tr}</small></div><span class='pill {'p-pend' if k else 'p-pend'}'>{h}</span></div></li>" for k,(a,n,tr,h,t) in enumerate(ITENS))
links=[('box','Pendentes',1),('cam','Registrar',0),('clock','Histórico',0),('sheet','Planilha do mês',0),('grid','Porteiros',0)]
pc = pg(f"""<div class='shell'><aside class='side'><div class='logo'>{ic('box')} Portaria</div>{"".join(f"<a class='{'on' if o else ''}'>{ic(i)}{t}</a>" for i,t,o in links)}<div class='me'><div class='av' style='width:38px;height:38px'>K</div>Kaio · admin</div></aside>
<section class='main'><div class='hd anim'><div><h1>Encomendas pendentes</h1><p>Sexta, 19 de dezembro · Condomínio Teste</p></div><div class='btn coral'>{ic('plus')} Nova encomenda</div></div>
<div class='stats'><div class='card stat anim d1'><small>Aguardando</small><b style='color:#c2410c'>4</b></div><div class='card stat anim d2'><small>Chegaram hoje</small><b>2</b></div><div class='card stat anim d3'><small>Retiradas hoje</small><b style='color:#1f8a4c'>3</b></div><div class='card stat anim d4'><small>Mais antiga</small><b>3 dias</b></div></div>
<div class='cols'><div class='dark anim d2'><h3>Pendentes <small>ordenar: mais novas</small></h3><ul style='display:flex;flex-direction:column;gap:4px'>{rows}</ul></div>
<div class='card det anim d3'><div class='gfoto'>{ic('box')}</div><div><span class='pill p-pend'>Aguardando retirada</span><h2 style='margin-top:10px'>A-101 · Maria Souza</h2><p class='sub'>Mercado Livre · caixa média</p>
<div class='tl'><div><span class='dot'>{ic('check')}</span><span>Chegou<br><small>Hoje 14:20 · recebida por Kaio</small></span></div><div><span class='dot w'></span><span>Retirada<br><small>Aguardando</small></span></div></div>
<div style='display:grid;grid-template-columns:minmax(0,1fr) 96px auto;gap:10px;margin-top:22px;align-items:end'><div class='in'><label>Quem retirou</label><div>Nome</div></div><div class='in'><label>Apartamento</label><div>A-101</div></div><div class='btn verde' style='padding:0 24px'>{ic('check')} Dar baixa</div></div></div></div></div></section></div>""")
for n,h in [('E-mobile-pendentes',pend),('E-mobile-registrar',reg),('E-mobile-detalhe-baixa',det),('E-pc-dashboard',pc)]: open(n+'.html','w').write(h)
