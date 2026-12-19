import { useEffect, useRef } from 'react'

// Pergunta de confirmação no estilo do app (no lugar do confirm() genérico do navegador).
export default function Confirma({ texto, ok, perigo, onSim, onNao }: { texto: string; ok: string; perigo?: boolean; onSim: () => void; onNao: () => void }) {
  const r = useRef<HTMLDialogElement>(null)
  useEffect(() => { r.current?.showModal() }, [])
  return (
    <dialog ref={r} className="confirma" onCancel={onNao} onClick={(e) => e.target === r.current && onNao()}>
      <div className="corpo">
        <p>{texto}</p>
        <div className="botoes">
          <button type="button" className="cinza" onClick={onNao}>Voltar</button>
          <button type="button" className={perigo ? 'perigo' : 'verde'} onClick={onSim}>{ok}</button>
        </div>
      </div>
    </dialog>
  )
}
