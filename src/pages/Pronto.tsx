import { useEffect, type ReactNode } from 'react'

// Outras encomendas da prateleira: x, y (base), largura, altura.
const CAIXAS = [[34, 122, 40, 30], [172, 122, 34, 42], [34, 186, 32, 40], [70, 186, 38, 24], [160, 186, 46, 32]]

// Tela de "deu certo": fica até a pessoa tocar. A encomenda que chega entra na prateleira da portaria; a entregue sai dela.
export default function Pronto({ titulo, chega, children, botoes }: { titulo: string; chega?: boolean; children: ReactNode; botoes: ReactNode }) {
  useEffect(() => { navigator.vibrate?.(80); window.scrollTo(0, 0) }, [])
  return (
    <div className="pronto" role="status">
      <svg className={chega ? 'chega' : 'sai'} viewBox="0 0 240 200" aria-hidden="true">
        <rect className="estante" x="16" y="56" width="208" height="144" rx="12" />
        <path className="vao" d="M26 66h188v56H26zM26 130h188v56H26z" />
        {CAIXAS.map(([x, y, w, h]) => <g key={`${x}-${y}`} className="cx"><rect x={x} y={y - h} width={w} height={h} rx="3" /><path d={`M${x + w / 2} ${y - h}v${h * 0.4}`} /></g>)}
        <g className="cx nossa"><rect x="92" y="78" width="60" height="44" rx="4" /><path d="M122 78v18" /></g>
        <path className="vaso" d="M40 38h44l-5 18H45z" />
        {[48, 62, 76].map((x, i) => (
          <g key={x} className="flor" style={{ animationDelay: `${0.5 + i * 0.08}s` }}>
            <path d={`M${x} 39v-11`} />
            {[0, 72, 144, 216, 288].map((g) => <circle key={g} cx={x} cy="19.5" r="3.9" transform={`rotate(${g} ${x} 24)`} />)}
            <circle className="miolo" cx={x} cy="24" r="3" />
          </g>
        ))}
        <g className="selo"><circle cx="200" cy="44" r="26" /><path d="M188 45l8 8 16-18" /></g>
      </svg>
      <h1>{titulo}</h1>
      <div className="resumo">{children}</div>
      <div className="pilha">{botoes}</div>
    </div>
  )
}
