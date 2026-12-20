import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, type Encomenda } from '../lib/supabase'
import Foto from './Foto'
import Icon from './Icon'

// Cache em memória: ao voltar para a tela, mostra a lista anterior na hora e atualiza por baixo.
const cache: Record<string, Encomenda[]> = {}
// eslint-disable-next-line react-refresh/only-export-components
export const limparCache = () => { for (const k in cache) delete cache[k] }

// Tempo relativo curto ("há 2 h"); em âmbar quando passa de 48 h.
const rel = (iso: string) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 6e4))
  return m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} d`
}

export default function Lista({ modo }: { modo: 'pendentes' | 'historico' }) {
  const [itens, setItens] = useState<Encomenda[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const pend = modo === 'pendentes'

  useEffect(() => {
    setItens(cache[modo] ?? null)
    const q = supabase.from('encomendas').select('*')
    ;(pend ? q.is('retirado_em', null).order('recebido_em') : q.not('retirado_em', 'is', null).order('retirado_em', { ascending: false }))
      .limit(300)
            .then(({ data, error }) => {
        setErro(error?.message ?? null)
        if (data) { cache[modo] = data; setItens(data) } else setItens((atual) => atual ?? [])
      })
  }, [pend, modo])

  const limpa = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '')
  const termo = limpa(busca.trim())
  const vis = (itens ?? []).filter((e) =>
    limpa([e.destinatario, e.transportadora, e.retirado_por_nome, e.apartamento].join(' ')).includes(termo))

  return (
    <>
      <h1>{pend ? 'Pendentes' : 'Histórico'}{itens && <span className="cont">{itens.length}</span>}</h1>
      <label className="busca"><Icon n="search" /><input type="search" placeholder="Buscar nome, apartamento…" value={busca} onChange={(e) => setBusca(e.target.value)} /></label>
      {!pend && <small className="aviso">O histórico guarda só os últimos 30 dias.</small>}
      {erro && <p className="erro">{erro}</p>}
      {itens === null && <ul className="lista" aria-busy="true">{[0, 1, 2, 3].map((i) => <li key={i} className="sk-item sk" />)}</ul>}
      {itens && !vis.length && <p className="centro">{termo ? 'Nada encontrado' : pend ? 'Nenhuma encomenda pendente' : 'Histórico vazio'}</p>}
      <ul className="lista">
        {vis.map((e) => (
          <li key={e.id}>
            <Link to={`/e/${e.id}`}>
              <Foto path={e.foto_path} className="mini" />
              <div className="tx">
                <div className="l1"><b>{e.apartamento}</b>{pend ? <span className={`rel${Date.now() - new Date(e.recebido_em).getTime() > 48 * 36e5 ? ' atraso' : ''}`}>{rel(e.recebido_em)}</span> : <span className="pill ok">Retirada</span>}</div>
                <span>{e.destinatario}</span>
                <small>{e.transportadora ?? 'Sem transportadora'} · {pend ? fmt(e.recebido_em) : `${fmt(e.retirado_em!)} por ${e.retirado_por_nome}`}</small>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const fmt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
