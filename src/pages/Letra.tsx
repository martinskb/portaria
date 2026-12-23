import { useState } from 'react'
import { TAMANHOS, letraAtual, usarLetra } from '../lib/letra'

export default function Letra() {
  const [atual, setAtual] = useState(letraAtual)
  return (
    <div className="letras" role="group" aria-label="Tamanho da letra">
      {TAMANHOS.map(([nome, px]) => (
        <button key={px} type="button" aria-pressed={atual === px} onClick={() => { usarLetra(px); setAtual(px) }}>
          <b style={{ fontSize: px * 1.3 }} aria-hidden="true">A</b><span>{nome}</span>
        </button>
      ))}
    </div>
  )
}
