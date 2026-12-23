import { useEffect, type ReactNode } from 'react'

const JANELAS = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((n) => n !== 4)

// Tela de "deu certo": fica até a pessoa tocar. Encomenda que chega acende a janela do morador; entregue, apaga.
export default function Pronto({ titulo, acende, children, botoes }: { titulo: string; acende?: boolean; children: ReactNode; botoes: ReactNode }) {
  useEffect(() => { navigator.vibrate?.(80); window.scrollTo(0, 0) }, [])
  return (
    <div className="pronto" role="status">
      <svg className={acende ? 'acende' : 'apaga'} viewBox="0 0 240 200" aria-hidden="true">
        <path className="predio" d="M20 200V26q0-12 12-12h176q12 0 12 12v174z" />
        {JANELAS.map((n) => <rect key={n} className="jan" x={42 + (n % 3) * 58} y={36 + Math.floor(n / 3) * 56} width="40" height="38" rx="5" />)}
        <rect className="jan" x="92" y="84" width="56" height="50" rx="6" />
        <rect className="luz" x="92" y="84" width="56" height="50" rx="6" />
        <path className="caixilho" d="M120 84v50M92 109h56" />
        <rect className="vaso" x="86" y="136" width="68" height="12" rx="4" />
        {[96, 112, 128, 144].map((x, i) => (
          <g key={x} className="flor" style={{ animationDelay: `${0.5 + i * 0.08}s` }}>
            <path d={`M${x} 137v-9`} />
            {[0, 72, 144, 216, 288].map((g) => <circle key={g} cx={x} cy="122.5" r="2.9" transform={`rotate(${g} ${x} 126)`} />)}
            <circle className="miolo" cx={x} cy="126" r="2.2" />
          </g>
        ))}
        <g className="selo"><circle cx="200" cy="38" r="26" /><path d="M188 39l8 8 16-18" /></g>
      </svg>
      <h1>{titulo}</h1>
      <div className="resumo">{children}</div>
      <div className="pilha">{botoes}</div>
    </div>
  )
}
