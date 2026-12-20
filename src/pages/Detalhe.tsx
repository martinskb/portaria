import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase, type Encomenda } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import Foto from './Foto'
import { fmt } from './Lista'
import Apto from './Apto'
import Icon from './Icon'
import Confirma from './Confirma'
import { useToast } from '../lib/toast'

export default function Detalhe() {
  const { id } = useParams()
  const nav = useNavigate()
  const voltar = () => (history.state?.idx > 0 ? nav(-1) : nav('/', { replace: true }))
  const { nomes, isAdmin } = useAuth()
  const [e, setE] = useState<Encomenda | null | undefined>()
  const [nome, setNome] = useState('')
  const [unidade, setUnidade] = useState('')
  const toast = useToast()
  const [enviando, setEnviando] = useState(false)
  const [falha, setFalha] = useState<string | null>(null)
  const [pergunta, setPergunta] = useState<'baixa' | 'apagar' | null>(null)

  useEffect(() => {
    supabase.from('encomendas').select('*').eq('id', id!).maybeSingle().then(({ data, error }) => { setFalha(error?.message ?? null); setE(data) })
  }, [id])

  async function baixa() {
    setPergunta(null)
    setEnviando(true)
    const { error } = await supabase.rpc('dar_baixa', { p_id: id, p_nome: nome, p_apartamento: unidade })
    if (error) { toast.erro(error.message); setEnviando(false) } else { toast.ok(`Retirada registrada: ${nome.trim()} (${unidade})`); voltar() }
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
  return (
    <div className="detalhe estreita">
      <div className="titulo"><button className="voltar" onClick={voltar} aria-label="Voltar"><Icon n="back" /></button><h1>{e.apartamento} · {e.destinatario}</h1></div>
      <Foto path={e.foto_path} className="grande" />
      <div className="info">
        <span className={`pill ${e.retirado_em ? 'ok' : 'pend'}`}>{e.retirado_em ? 'Retirada' : 'Aguardando retirada'}</span>
        <p className="mut">{e.transportadora ?? 'Sem transportadora'}{e.observacao && ` · ${e.observacao}`}</p>
        <div className="tl">
          <div><span className="dot"><Icon n="check" /></span><span>Chegou<small>{fmt(e.recebido_em)} · recebida por {nomes[e.recebido_por] ?? '—'}</small></span></div>
          <div><span className={`dot ${e.retirado_em ? '' : 'w'}`}>{e.retirado_em && <Icon n="check" />}</span>
            <span>Retirada<small>{e.retirado_em ? `${fmt(e.retirado_em)} · ${e.retirado_por_nome} (${e.retirado_apartamento}) · baixa de ${nomes[e.baixa_por ?? ''] ?? '—'}` : 'Aguardando'}</small></span></div>
        </div>
        {!e.retirado_em && (
          <form className="form" onSubmit={(ev: FormEvent) => { ev.preventDefault(); setPergunta('baixa') }}>
            <label className="in"><span>Quem retirou</span><input required placeholder="Nome" value={nome} onChange={(x) => setNome(x.target.value)} /></label>
            <label className="in"><span>Apartamento de quem retirou</span><Apto value={unidade} onChange={setUnidade} placeholder="A-101" /></label>
            <button className="verde" disabled={enviando}><Icon n="check" />{enviando ? 'Salvando…' : 'Confirmar retirada'}</button>
          </form>
        )}
        {pergunta === 'baixa' && <Confirma texto={`Confirmar retirada por ${nome.trim()} (${unidade})?`} ok="Confirmar" onSim={baixa} onNao={() => setPergunta(null)} />}
        {pergunta === 'apagar' && <Confirma perigo texto="Apagar esta encomenda e a foto? Não dá para desfazer." ok="Apagar" onSim={apagar} onNao={() => setPergunta(null)} />}
        {isAdmin && <button className="perigo" onClick={() => setPergunta('apagar')}>Apagar encomenda (admin)</button>}
      </div>
    </div>
  )
}
