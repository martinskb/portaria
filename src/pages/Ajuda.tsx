import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import Letra from './Letra'

// Desenho animado de cada tarefa: um dedo toca, a etapa acende. O texto ao lado diz a mesma coisa parado.
function Cena({ icones }: { icones: ('cam' | 'grid' | 'user' | 'check' | 'box' | 'users')[] }) {
  return <div className="cena" aria-hidden="true">{icones.map((n, i) => <span key={i} style={{ animationDelay: `${i * 1.2}s` }}><Icon n={n} /></span>)}<i /></div>
}

const PAGINAS = [
  { titulo: 'Qual letra é melhor para você?', corpo: <><p>Toque em uma delas. A tela muda na hora.</p><Letra /></> },
  { titulo: 'Quando chega uma encomenda', corpo: <><Cena icones={['cam', 'grid', 'check']} /><ol><li>Toque em <b>Chegou encomenda</b> e tire a foto.</li><li>Escolha o apartamento. O nome é só se souber.</li><li>Confira e toque em <b>Salvar</b>.</li></ol></> },
  { titulo: 'Quando o morador vem buscar', corpo: <><Cena icones={['box', 'users', 'check']} /><ol><li>No Início, toque na encomenda dele.</li><li>Diga quem veio buscar.</li><li>Toque em <b>Sim, entregar</b>.</li></ol></> },
]

export default function Ajuda({ onFechar }: { onFechar: () => void }) {
  const r = useRef<HTMLDialogElement>(null)
  const [p, setP] = useState(0)
  const ultima = p === PAGINAS.length - 1
  useEffect(() => { r.current?.showModal() }, [])
  return (
    <dialog ref={r} className="folha ajuda" onCancel={onFechar} aria-labelledby="ajuda-t">
      <div className="corpo">
        <small>Passo {p + 1} de {PAGINAS.length}</small>
        <div key={p} className="pagina"><h2 id="ajuda-t">{PAGINAS[p].titulo}</h2>{PAGINAS[p].corpo}</div>
        <button type="button" className="gigante" onClick={() => (ultima ? onFechar() : setP(p + 1))}>{ultima ? 'Entendi, começar' : 'Continuar'}</button>
        <button type="button" className="texto" onClick={() => (p ? setP(p - 1) : onFechar())}>{p ? 'Voltar' : 'Pular'}</button>
      </div>
    </dialog>
  )
}
