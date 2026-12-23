import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import Icon from '../pages/Icon'

type Aviso = { id: number; tipo: 'ok' | 'erro'; texto: string; saindo?: boolean }
type Ctx = { ok: (t: string) => void; erro: (t: string) => void }
const ToastCtx = createContext<Ctx>({ ok: () => {}, erro: () => {} })
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastCtx)

// Avisos curtos no topo: verde quando deu certo, vermelho quando falhou. Somem sozinhos.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const seq = useRef(0)
  const mostrar = useCallback((tipo: Aviso['tipo'], texto: string) => {
    const id = ++seq.current
    setAvisos((a) => [...a.slice(-2), { id, tipo, texto }])
    setTimeout(() => setAvisos((a) => a.map((x) => (x.id === id ? { ...x, saindo: true } : x))), tipo === 'erro' ? 9000 : 6000)
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), tipo === 'erro' ? 9250 : 6250)
  }, [])
  const valor = useRef<Ctx>({ ok: (t) => mostrar('ok', t), erro: (t) => mostrar('erro', t) })

  return (
    <ToastCtx.Provider value={valor.current}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {avisos.map((a) => (
          <div key={a.id} className={`toast ${a.tipo}${a.saindo ? ' saindo' : ''}`}>
            <span className="toast-ic"><Icon n={a.tipo === 'ok' ? 'check' : 'alert'} /></span>
            <span>{a.texto}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
