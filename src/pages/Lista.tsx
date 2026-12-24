import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, type Encomenda } from '../lib/supabase'
import Foto from './Foto'
import Icon from './Icon'
import Placa from './Placa'
import { explica } from '../lib/erro'

// Cache em memória: ao voltar para a tela, mostra a lista anterior na hora e atualiza por baixo.
const cache: Record<string, Encomenda[]> = {}
// eslint-disable-next-line react-refresh/only-export-components
export const limparCache = () => { for (const k in cache) delete cache[k] }

const plural = (n: number, u: string) => `há ${n} ${u}${n > 1 ? 's' : ''}`
// Tempo relativo ("há 2 horas"); em âmbar quando passa de 48 h.
const rel = (iso: string) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 6e4))
  return m < 60 ? plural(m, 'minuto') : m < 1440 ? plural(Math.round(m / 60), 'hora') : plural(Math.round(m / 1440), 'dia')
}

export default function Lista({ modo }: { modo: 'pendentes' | 'historico' }) {
  const [itens, setItens] = useState<Encomenda[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const pend = modo === 'pendentes'

  useEffect(() => {
    setItens(cache[modo] ?? null)
    const buscar = () => {
    const q = supabase.from('encomendas').select('*')
    ;(pend ? q.is('retirado_em', null).order('recebido_em') : q.not('retirado_em', 'is', null).order('retirado_em', { ascending: false }))
      .limit(300)
      .then(({ data, error }) => {
        setErro(error ? explica(error.message) : null)
        if (data) { cache[modo] = data; setItens(data) } else setItens((atual) => atual ?? [])
      })
    }
    buscar()
    // Portaria com mais de um aparelho: atualiza a cada minuto e ao voltar para o app.
    const seVisivel = () => { if (!document.hidden) buscar() }
    const t = setInterval(seVisivel, 60e3)
    document.addEventListener('visibilitychange', seVisivel)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', seVisivel) }
  }, [pend, modo])

  const limpa = (t: string) => t.normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g, '')
  const termo = limpa(busca.trim())
  const vis = (itens ?? []).filter((e) =>
    limpa([e.destinatario, e.transportadora, e.retirado_por_nome, e.apartamento].join(' ')).includes(termo))

  return (
    <>
      <h1>{pend ? (itens?.length ? `${itens.length} ${itens.length > 1 ? 'encomendas' : 'encomenda'} para entregar` : 'Para entregar') : 'Entregues'}</h1>
      <label className="busca"><Icon n="search" /><input type="search" placeholder="Apartamento ou nome" value={busca} onChange={(e) => setBusca(e.target.value)} /></label>
      {!pend && <small className="aviso">Ficam aqui por 30 dias depois da entrega.</small>}
      {erro && <p className="erro">{erro}</p>}
      {pend && vis.length > 0 && <p className="dica">O morador veio buscar? Toque na encomenda dele.</p>}
      {itens === null && <ul className="lista" aria-busy="true">{[0, 1, 2, 3].map((i) => <li key={i} className="sk-item sk" />)}</ul>}
      {itens && !vis.length && <p className="centro">{termo ? 'Nada encontrado' : pend ? 'Tudo entregue! Nenhuma encomenda esperando.' : 'Nenhuma encomenda entregue ainda.'}</p>}
      <ul className="lista">
        {vis.map((e) => (
          <li key={e.id}>
            <Link to={`/e/${e.id}`}>
              <Placa apto={e.apartamento} />
              <div className="tx">
                <span>{e.destinatario || 'Sem nome'}</span>
                {pend ? <small className={Date.now() - new Date(e.recebido_em).getTime() > 48 * 36e5 ? 'atraso' : ''}>{rel(e.recebido_em)}{e.transportadora && ` · ${e.transportadora}`}</small>
                  : <small>Levou: {e.retirado_por_nome}, {fmt(e.retirado_em!)}</small>}
              </div>
              <Foto path={e.foto_path} className="mini" />
            </Link>
          </li>
        ))}
      </ul>
      {pend && <Link to="/nova" state={{ desdeHome: true }} className="gigante chegou"><Icon n="cam" />Chegou encomenda</Link>}
    </>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const fmt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
