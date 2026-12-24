import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase, type Encomenda } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import Foto from './Foto'
import { fmt } from './Lista'
import Apto from './Apto'
import Icon from './Icon'
import Placa from './Placa'
import Confirma from './Confirma'
import Pronto from './Pronto'
import { explica } from '../lib/erro'
import { useToast } from '../lib/toast'

export default function Detalhe() {
  const { id } = useParams()
  const nav = useNavigate()
  const voltar = () => (history.state?.idx > 0 ? nav(-1) : nav('/', { replace: true }))
  const { nomes, isAdmin } = useAuth()
  const [e, setE] = useState<Encomenda | null | undefined>()
  const [nome, setNome] = useState('')
  const [unidade, setUnidade] = useState('')
  const [outra, setOutra] = useState(false)
  const [pronto, setPronto] = useState(false)
  const toast = useToast()
  const [enviando, setEnviando] = useState(false)
  const [falha, setFalha] = useState<string | null>(null)
  const [pergunta, setPergunta] = useState<'baixa' | 'apagar' | null>(null)

  useEffect(() => {
    supabase.from('encomendas').select('*').eq('id', id!).maybeSingle().then(({ data, error }) => { setFalha(error ? explica(error.message) : null); setE(data); if (data) setUnidade(data.apartamento) })
  }, [id])

  async function baixa() {
    setPergunta(null)
    setEnviando(true)
    const { error } = await supabase.rpc('dar_baixa', { p_id: id, p_nome: nome, p_apartamento: unidade })
    setEnviando(false)
    if (error) toast.erro(`Não salvou. ${explica(error.message)}`); else setPronto(true)
  }

  async function apagar() {
    setPergunta(null)
    const { data, error } = await supabase.from('encomendas').delete().eq('id', id!).select('id')
    if (error || !data?.length) return toast.erro(error?.message ?? 'Sem permissão para apagar')
    await supabase.storage.from('encomendas').remove([e!.foto_path])
    toast.ok('Encomenda apagada'); voltar()
  }

  if (e === undefined) return <div aria-busy="true"><div className="grande sk" /><div className="sk sk-linha" /><div className="sk sk-linha" /></div>
  if (falha) return <p className="centro erro" role="alert">Não foi possível carregar: {falha}</p>
  if (e === null) return <p className="centro">Encomenda não encontrada</p>
  const digita = outra || !e.destinatario // sem nome guardado não há botão para tocar: pergunta direto
  if (pronto) return <Pronto titulo="Entregue!" botoes={<button className="gigante" onClick={voltar}>Voltar ao início</button>}><Placa grande apto={e.apartamento} /><span>Levou: {nome.trim()}</span></Pronto>
  return (
    <div className="detalhe estreita">
      <div className="titulo"><button className="voltar-bt" onClick={voltar}><Icon n="back" />Voltar</button></div>
      <Foto path={e.foto_path} className="grande" />
      <div className="info">
        <h1 className="dono"><Placa grande apto={e.apartamento} />{e.destinatario || 'Sem nome'}</h1>
        {(e.transportadora || e.observacao) && <p className="mut">{[e.transportadora, e.observacao].filter(Boolean).join(' · ')}</p>}
        {!e.retirado_em && !digita && (
          <div className="pilha">
            <h2>Quem veio buscar?</h2>
            <button className="gigante" disabled={enviando} onClick={() => { setNome(e.destinatario); setUnidade(e.apartamento); setPergunta('baixa') }}><Icon n="user" />{e.destinatario}</button>
            <button className="gigante claro" disabled={enviando} onClick={() => { setNome(''); setOutra(true) }}><Icon n="users" />Outra pessoa</button>
          </div>
        )}
        {!e.retirado_em && digita && (
          <form className="form passo" onSubmit={(ev: FormEvent) => { ev.preventDefault(); setPergunta('baixa') }}>
            <h2>Quem está levando?</h2>
            <label className="in"><span>Nome da pessoa</span><input required autoFocus={outra} maxLength={120} pattern=".*\S.*" title="Escreva o nome de quem está levando" autoCapitalize="words" autoComplete="off" value={nome} onChange={(x) => setNome(x.target.value)} /></label>
            {outra && <label className="in"><span>Apartamento dela</span><Apto value={unidade} onChange={setUnidade} placeholder="A-101" /></label>}
            <button className="gigante" disabled={enviando}><Icon n="check" />{enviando ? 'Salvando…' : 'Entregar'}</button>
            {outra && <button type="button" className="texto" onClick={() => setOutra(false)}>Voltar</button>}
          </form>
        )}
        <div className="tl">
          <div><span className="dot"><Icon n="check" /></span><span>Chegou<small>{fmt(e.recebido_em)} · recebida por {nomes[e.recebido_por] ?? '—'}</small></span></div>
          <div><span className={`dot ${e.retirado_em ? '' : 'w'}`}>{e.retirado_em && <Icon n="check" />}</span>
            <span>Entregue<small>{e.retirado_em ? `${fmt(e.retirado_em)} · ${e.retirado_por_nome} (${e.retirado_apartamento}) · baixa de ${nomes[e.baixa_por ?? ''] ?? '—'}` : 'Ainda na portaria'}</small></span></div>
        </div>
        {pergunta === 'baixa' && <Confirma texto={`Entregar a encomenda para ${nome.trim()}?`} ok="Sim, entregar" onSim={baixa} onNao={() => setPergunta(null)} />}
        {pergunta === 'apagar' && <Confirma perigo texto="Apagar esta encomenda e a foto? Não dá para desfazer." ok="Apagar" onSim={apagar} onNao={() => setPergunta(null)} />}
        {isAdmin && <button className="perigo" onClick={() => setPergunta('apagar')}>Apagar encomenda (admin)</button>}
      </div>
    </div>
  )
}
