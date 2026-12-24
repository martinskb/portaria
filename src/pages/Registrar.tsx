import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import { explica } from '../lib/erro'
import Camera from './Camera'
import Icon from './Icon'
import Placa from './Placa'
import Pronto from './Pronto'
import Teclado from './Teclado'

const EMPRESAS = ['Mercado Livre', 'Shopee', 'Amazon', 'Correios']

// Uma pergunta por tela: foto, apartamento, nome, conferir. Cada passo entra no histórico,
// então o "voltar" do celular volta um passo em vez de perder tudo.
export default function Registrar() {
  const { perfil } = useAuth()
  const nav = useNavigate()
  const { state } = useLocation()
  const passo: number = state?.passo ?? 0
  const toast = useToast()
  const [foto, setFoto] = useState<Blob | null>(null)
  const [preview, setPreview] = useState<string>()
  const [camera, setCamera] = useState(passo === 0)
  const [apto, setApto] = useState('')
  const [nome, setNome] = useState('')
  const [conhecidos, setConhecidos] = useState<string[]>([])
  const [empresa, setEmpresa] = useState('')
  const [observacao, setObservacao] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [pronto, setPronto] = useState(false)
  const ir = (p: number) => nav('/nova', { state: { ...state, passo: p } })
  const inicio = () => (state?.desdeHome ? nav(-1) : nav('/', { replace: true }))

  // Página recarregada no meio: a foto se perdeu, volta ao primeiro passo.
  const conferido = useRef(false)
  useEffect(() => {
    if (!conferido.current && passo > 0) nav(-passo)
    conferido.current = true
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.scrollTo(0, 0) }, [passo])

  // Quem já recebeu nesse apartamento vira botão: na maioria das vezes ninguém precisa digitar.
  useEffect(() => {
    if (passo !== 2) return
    let vivo = true
    supabase.from('encomendas').select('destinatario').eq('apartamento', apto).order('recebido_em', { ascending: false }).limit(30)
      .then(({ data }) => { if (vivo) setConhecidos([...new Set((data ?? []).map((d) => d.destinatario as string).filter(Boolean))].slice(0, 4)) })
    return () => { vivo = false }
  }, [passo, apto])

  function escolherFoto(f: Blob) {
    if (preview) URL.revokeObjectURL(preview)
    setFoto(f); setPreview(URL.createObjectURL(f)); setCamera(false)
    if (passo === 0) ir(1)
  }

  async function salvar() {
    setEnviando(true)
    try {
      const id = crypto.randomUUID()
      const path = `${perfil!.condominio_id}/${id}.jpg`
      const up = await supabase.storage.from('encomendas').upload(path, foto!, { contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const { error } = await supabase.from('encomendas').insert({
        id, condominio_id: perfil!.condominio_id, apartamento: apto, destinatario: nome.trim(),
        transportadora: empresa.trim() || null, observacao: observacao.trim() || null, foto_path: path,
      })
      if (error) throw error
      setPronto(true)
      nav(-passo)
    } catch (err) { toast.erro(`Não salvou. ${explica((err as Error).message)}`) }
    setEnviando(false)
  }

  function outra() {
    setFoto(null); setPreview(undefined); setApto(''); setNome(''); setEmpresa(''); setObservacao(''); setPronto(false); setCamera(true)
  }

  if (pronto) return (
    <Pronto chega titulo="Encomenda salva!" botoes={<>
      <button className="gigante" onClick={inicio}>Voltar ao início</button>
      <button className="gigante claro" onClick={outra}><Icon n="cam" />Chegou outra</button>
    </>}><Placa grande apto={apto} />{nome.trim() && <span>{nome.trim()}</span>}<small>Os outros porteiros já veem na lista.</small></Pronto>
  )

  return (
    <div className="estreita">
      {camera && <Camera onFoto={escolherFoto} onFechar={() => setCamera(false)} />}
      {passo > 0 && <div className="topo-passo">
        <button type="button" className="voltar-bt" onClick={() => nav(-1)}><Icon n="back" />Voltar</button>
        <span className="progresso" role="img" aria-label={`Passo ${passo} de 3`}>{[1, 2, 3].map((n) => <i key={n} className={n <= passo ? 'on' : ''} />)}</span>
      </div>}
      <div key={passo} className="passo">
        {passo === 0 && <>
          <h1>Tire a foto da encomenda</h1>
          <button type="button" className="foto" onClick={() => setCamera(true)}><Icon n="cam" /><span>Abrir a câmera</span></button>
        </>}
        {passo === 1 && <>
          <h1>Qual é o apartamento?</h1>
          <Teclado value={apto} onChange={setApto} />
          <button className="gigante fixo" disabled={apto.length < 3} onClick={() => ir(2)}>Continuar</button>
        </>}
        {passo === 2 && <form className="form" onSubmit={(e) => { e.preventDefault(); ir(3) }}>
          <h1>Para quem é?</h1>
          {conhecidos.length > 0 && <div className="pilha">
            <p className="dica">Já receberam no {apto}. Toque no nome:</p>
            {conhecidos.map((n) => <button key={n} type="button" className="escolha" onClick={() => { setNome(n); ir(3) }}><Icon n="user" />{n}</button>)}
          </div>}
          <label className="in"><span>{conhecidos.length ? 'Ou escreva outro nome' : 'Nome do morador (se souber)'}</span>
            <input maxLength={120} autoCapitalize="words" autoComplete="off" enterKeyHint="next" value={nome} onChange={(e) => setNome(e.target.value)} /></label>
          <button className="gigante">{nome.trim() ? 'Continuar' : 'Continuar sem nome'}</button>
        </form>}
        {passo === 3 && <form className="form" onSubmit={(e) => { e.preventDefault(); salvar() }}>
          <h1>Está tudo certo?</h1>
          <div className="conferir">
            <button type="button" onClick={() => setCamera(true)} aria-label="Tirar outra foto"><img src={preview} alt="Foto da encomenda" /><small>Trocar foto</small></button>
            <div><Placa grande apto={apto} /><span>{nome.trim() || 'Sem nome'}</span></div>
          </div>
          <fieldset><legend>Quem trouxe? <small>(se souber)</small></legend>
            <div className="fichas">{EMPRESAS.map((n) => <button key={n} type="button" aria-pressed={empresa === n} onClick={() => setEmpresa(empresa === n ? '' : n)}>{n}</button>)}</div>
          </fieldset>
          <details><summary>Escrever mais detalhes</summary>
            <label className="in"><span>Outra transportadora</span><input maxLength={80} value={EMPRESAS.includes(empresa) ? '' : empresa} onChange={(e) => setEmpresa(e.target.value)} /></label>
            <label className="in"><span>Observação</span><textarea maxLength={500} value={observacao} onChange={(e) => setObservacao(e.target.value)} /></label>
          </details>
          <button className="gigante fixo" disabled={enviando}><Icon n="check" />{enviando ? 'Salvando…' : 'Salvar'}</button>
        </form>}
      </div>
    </div>
  )
}
