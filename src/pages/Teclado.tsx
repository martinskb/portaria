import { useEffect } from 'react'
import { normalizaApto } from './Apto'
import Icon from './Icon'

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const NUMEROS = '123456789'.split('')

// Teclas grandes para o apartamento: primeiro a letra do bloco, depois o número. No PC o teclado físico também vale.
export default function Teclado({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const apagar = () => onChange(normalizaApto(value.length === 3 ? value[0] : value.slice(0, -1)))
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Backspace') apagar()
      else if (/^[a-z]$/i.test(e.key) ? !value : value && /^\d$/.test(e.key)) onChange(normalizaApto(value + e.key))
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })
  return (
    <>
      <div className="visor" aria-live="polite">
        <span className={value ? 'cheio' : 'vez'}>{value[0] ?? '?'}</span><i>-</i>
        <span className={value.length > 2 ? 'cheio' : value ? 'vez' : ''}>{value.slice(2) || '?'}</span>
      </div>
      <p className="dica">{value.length > 2 ? 'Está certo? Toque em Continuar' : value ? 'Agora toque no número' : 'Toque na letra do bloco'}</p>
      {value ? (
        <div className="teclas numeros">
          {NUMEROS.map((n) => <button key={n} type="button" onClick={() => onChange(normalizaApto(value + n))}>{n}</button>)}
          <button type="button" className="apaga" onClick={() => onChange('')}>Limpar</button>
          <button type="button" onClick={() => onChange(normalizaApto(value + 0))}>0</button>
          <button type="button" className="apaga" onClick={apagar} aria-label="Apagar o último"><Icon n="apaga" /></button>
        </div>
      ) : (
        <div className="teclas letrinhas">{LETRAS.map((l) => <button key={l} type="button" onClick={() => onChange(l)}>{l}</button>)}</div>
      )}
    </>
  )
}
