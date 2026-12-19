ITENS = [
 ("A-101","Maria Souza","Mercado Livre","Hoje 14:20","há 2 h","#f59e0b"),
 ("B-204","João Pereira","Shopee","Ontem 09:05","há 1 dia","#f97316"),
 ("A-308","Ana Lima","Correios","Seg 16:40","há 2 dias","#ef4444"),
 ("B-105","Carlos Mota","TikTok Shop","Sex 11:15","há 3 dias","#ef4444"),
]
BOX = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><path d='M32 8 54 19v26L32 56 10 45V19z' fill='%23d6a96b' stroke='%238a5a24' stroke-width='3' stroke-linejoin='round'/><path d='M10 19l22 11 22-11M32 30v26' fill='none' stroke='%238a5a24' stroke-width='3'/></svg>"
def pagina(nome, css, tem_selo):
    lis = "".join(f"""<li><a><span class="thumb"><img src="{BOX}"></span><span class="txt"><b class="apto">{a}</b><span class="nome">{n}</span><small>{t} · {h}</small></span><span class="chip" style="--c:{c}">Aguardando</span></a></li>""" for a,n,t,h,_,c in ITENS)
    return f"""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{nome}</title>
<style>*{{box-sizing:border-box}}body{{margin:0}}ul{{list-style:none;margin:0;padding:0}}a{{display:flex;align-items:center;text-decoration:none;color:inherit}}img{{width:100%;height:100%}}
.txt{{display:flex;flex-direction:column;flex:1;min-width:0}}
{css}</style>
<header><b class="logo">📦 Portaria</b><span class="user">Kaio</span></header>
<nav><a class="on">Pendentes <i>4</i></a><a>Registrar</a><a>Histórico</a><a>Admin</a></nav>
<main><input class="busca" placeholder="🔎  Buscar por nome ou apartamento"><div class="hero">📷 Chegou uma encomenda</div><ul class="lista">{lis}</ul></main></html>"""

BASE_RESP = """
@media(min-width:900px){main{max-width:1040px;margin:0 auto}.lista{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
"""
temas = {}
temas["A-utilitario-amigavel"] = ("""
body{font:18px system-ui,sans-serif;background:#f8fafc;color:#0f172a}
header{display:flex;justify-content:space-between;align-items:center;background:#1d4ed8;color:#fff;padding:14px 18px}.logo{font-size:1.15rem}
nav{display:flex;background:#fff;border-bottom:1px solid #e2e8f0}nav a{flex:1;justify-content:center;padding:16px 4px;font-weight:600;color:#475569;font-size:.9rem}nav a.on{color:#1d4ed8;box-shadow:inset 0 -4px #1d4ed8}nav i{font-style:normal;background:#fef3c7;color:#b45309;border-radius:99px;padding:0 8px;margin-left:6px;font-size:.8rem}
main{padding:16px}.busca{width:100%;height:56px;border:1px solid #cbd5e1;border-radius:14px;padding:0 16px;font:inherit;background:#fff}
.hero{margin:14px 0;height:64px;border-radius:14px;background:#1d4ed8;color:#fff;font-weight:700;display:grid;place-items:center;font-size:1.1rem;box-shadow:0 4px 12px rgba(29,78,216,.3)}
.lista{display:grid;gap:10px}.lista a{background:#fff;border-radius:16px;padding:12px;gap:14px;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.thumb{width:72px;height:72px;border-radius:12px;background:#e0e7ff;flex:none;padding:10px}.apto{font-size:1.4rem;font-variant-numeric:tabular-nums}.nome{color:#0f172a}small{color:#64748b;font-size:.8rem}
.chip{background:color-mix(in srgb,var(--c) 18%,#fff);color:#92400e;font-size:.72rem;font-weight:700;padding:5px 10px;border-radius:99px;white-space:nowrap}
@media(max-width:560px){.chip{display:none}}
""",False)
temas["B-etiqueta-de-encomenda"] = ("""
body{font:18px system-ui,sans-serif;background:#f5efe4;color:#1c1917}
header{display:flex;justify-content:space-between;align-items:center;background:#1c1917;color:#f5efe4;padding:14px 18px}.logo{font:800 1.3rem 'Arial Narrow',Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase}
nav{display:flex;border-bottom:3px solid #1c1917}nav a{flex:1;justify-content:center;padding:15px 2px;font:700 .85rem 'Arial Narrow',Impact,sans-serif;text-transform:uppercase;letter-spacing:.05em;border-right:2px solid #1c1917}nav a:last-child{border:0}nav a.on{background:#ea580c;color:#fff}nav i{font-style:normal;margin-left:6px;background:#1c1917;color:#fff;padding:0 7px}
main{padding:16px}.busca{width:100%;height:56px;border:2px solid #1c1917;border-radius:6px;padding:0 16px;font:inherit;background:#fffaf0}
.hero{margin:16px 0;height:68px;border:2px solid #1c1917;border-radius:6px;background:#ea580c;color:#fff;font:800 1.25rem 'Arial Narrow',Impact,sans-serif;text-transform:uppercase;letter-spacing:.05em;display:grid;place-items:center;box-shadow:4px 4px 0 #1c1917}
.lista{display:grid;gap:14px}.lista a{background:#fffaf0;border:2px solid #1c1917;border-radius:6px;padding:12px;gap:14px;box-shadow:4px 4px 0 #1c1917;position:relative;overflow:hidden}
.thumb{width:68px;height:68px;border:2px solid #1c1917;background:#e8d5b0;flex:none;padding:8px}.apto{font:700 1.7rem ui-monospace,Menlo,monospace}.nome{font-weight:600}small{color:#57534e;font-size:.8rem}
.chip{border:2px solid #b45309;color:#b45309;transform:rotate(-6deg);font:800 .72rem 'Arial Narrow',Impact,sans-serif;text-transform:uppercase;letter-spacing:.1em;padding:4px 8px;white-space:nowrap}
@media(max-width:560px){.chip{position:absolute;right:8px;top:8px;font-size:.62rem}}
""",True)
temas["C-painel-noturno"] = ("""
body{font:19px system-ui,sans-serif;background:#0b0f17;color:#f8fafc}
header{display:flex;justify-content:space-between;align-items:center;background:#0b0f17;border-bottom:1px solid #243044;padding:14px 18px}.logo{font-size:1.15rem}.user{color:#94a3b8}
nav{display:flex;background:#0b0f17;border-bottom:1px solid #243044}nav a{flex:1;justify-content:center;padding:17px 4px;font-weight:600;color:#94a3b8;font-size:.9rem}nav a.on{color:#facc15;box-shadow:inset 0 -4px #facc15}nav i{font-style:normal;background:#facc15;color:#000;border-radius:99px;padding:0 8px;margin-left:6px;font-size:.8rem}
main{padding:16px}.busca{width:100%;height:60px;border:2px solid #334155;border-radius:14px;padding:0 16px;font:inherit;background:#161b26;color:#f8fafc}
.hero{margin:14px 0;height:72px;border-radius:99px;background:#facc15;color:#000;font-weight:800;display:grid;place-items:center;font-size:1.2rem}
.lista{display:grid;gap:12px}.lista a{background:#161b26;border-radius:14px;padding:14px 14px 14px 20px;gap:14px;position:relative;overflow:hidden}.lista a:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--c)}
li:nth-child(1) a{--c:#fb923c}li:nth-child(2) a{--c:#fb923c}li:nth-child(3) a{--c:#f87171}li:nth-child(4) a{--c:#f87171}
.thumb{width:72px;height:72px;border-radius:10px;background:#243044;flex:none;padding:10px}.apto{font-size:1.65rem;font-variant-numeric:tabular-nums}.nome{font-weight:600}small{color:#94a3b8;font-size:.82rem}
.chip{color:var(--c);border:2px solid var(--c);font-size:.72rem;font-weight:700;padding:4px 10px;border-radius:99px;white-space:nowrap}
@media(max-width:560px){.chip{display:none}}
""",False)
temas["D-papel-em-branco"] = ("""
body{font:18px system-ui,sans-serif;background:#fff;color:#111827}
header{display:flex;justify-content:space-between;align-items:center;padding:18px;border-bottom:1px solid #e5e7eb}.logo{font-size:1.2rem}.user{color:#6b7280}
nav{display:flex;gap:4px;padding:0 10px;border-bottom:1px solid #e5e7eb}nav a{padding:16px 10px;color:#6b7280;font-size:.95rem}nav a.on{color:#0f766e;font-weight:700;box-shadow:inset 0 -3px #0f766e}nav i{font-style:normal;margin-left:6px;color:#0f766e}
main{padding:20px 18px 110px}.busca{width:100%;height:56px;border:0;border-bottom:2px solid #d1d5db;font:inherit;padding:0 4px}
.hero{position:fixed;left:16px;right:16px;bottom:16px;height:60px;border-radius:10px;background:#0f766e;color:#fff;font-weight:700;display:grid;place-items:center;font-size:1.1rem}
.lista{margin-top:8px}.lista a{padding:16px 0;gap:14px;border-bottom:1px solid #e5e7eb}
.thumb{width:64px;height:64px;border-radius:8px;background:#f3f4f6;flex:none;padding:8px}.apto{font-size:1.5rem;font-variant-numeric:tabular-nums}small{color:#6b7280;font-size:.82rem}
.chip{font-size:.8rem;color:#6b7280;white-space:nowrap}.chip:before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--c);margin-right:6px}
@media(max-width:560px){.chip{display:none}}
@media(min-width:900px){main{max-width:760px}.lista{display:block}.hero{position:static;margin:20px 0;max-width:360px}}
""",False)
for nome,(css,selo) in temas.items():
    open(f"{nome}.html","w").write(pagina(nome, css+BASE_RESP if nome[0] in "ABC" else css, selo))
