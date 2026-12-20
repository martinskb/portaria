import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import Apto from './Apto'
import Camera from './Camera'
import Icon from './Icon'
import { useToast } from '../lib/toast'

export default function Registrar() {
  const { perfil } = useAuth()
  const nav = useNavigate()
  const { state } = useLocation()
  const [foto, setFoto] = useState<Blob | null>(null)
  const [preview, setPreview] = useState<string>()
  const [cameraAberta, setCameraAberta] = useState(false)
  const [unidade, setUnidade] = useState('')
  const [destinatario, setDestinatario] = useState('')
  const [transportadora, setTransportadora] = useState('')
  const [observacao, setObservacao] = useState('')
  const toast = useToast()
  const [enviando, setEnviando] = useState(false)

  function escolherFoto(f: Blob) {
    if (preview) URL.revokeObjectURL(preview)
    setFoto(f)
    setPreview(URL.createObjectURL(f))
    setCameraAberta(false)
    toast.ok('Foto capturada')
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!foto) return toast.erro('Tire a foto do produto antes de registrar')
    setEnviando(true)
    try {
      const id = crypto.randomUUID()
      const path = `${perfil!.condominio_id}/${id}.jpg`
      const up = await supabase.storage.from('encomendas').upload(path, foto, { contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const { error } = await supabase.from('encomendas').insert({
        id, condominio_id: perfil!.condominio_id, apartamento: unidade, destinatario: destinatario.trim().slice(0, 120),
        transportadora: transportadora.trim() || null, observacao: observacao.trim() || null,
        foto_path: path,
      })
      if (error) throw error
      toast.ok(`Encomenda ${unidade} registrada para ${destinatario.trim()}`)
      if (state?.desdeHome && history.state?.idx > 0) nav(-1); else nav('/', { replace: true })
    } catch (err) {
      toast.erro(`Não foi possível registrar: ${(err as Error).message}`)
      setEnviando(false)
    }
  }

  return (
    <form className="form estreita registrar" onSubmit={salvar}>
      <h1>Nova encomenda</h1>
      <button type="button" className="foto" onClick={() => setCameraAberta(true)}>
        {preview ? <img src={preview} alt="Foto do produto" /> : <><Icon n="cam" /><span>Abrir câmera</span></>}
      </button>
      {preview && <small className="aviso">Toque na foto para tirar outra.</small>}
      {cameraAberta && <Camera onFoto={escolherFoto} onFechar={() => setCameraAberta(false)} />}
      <label className="in"><span>Apartamento</span><Apto value={unidade} onChange={setUnidade} placeholder="A-101" /></label>
      <label className="in"><span>Para quem é</span><input required placeholder="Nome do morador" value={destinatario} onChange={(e) => setDestinatario(e.target.value)} /></label>
      <label className="in"><span>Transportadora (opcional)</span><input placeholder="Mercado Livre, Shopee…" value={transportadora} onChange={(e) => setTransportadora(e.target.value)} /></label>
      <label className="in"><span>Observação (opcional)</span><textarea value={observacao} onChange={(e) => setObservacao(e.target.value)} /></label>
      <button disabled={enviando}><Icon n="check" />{enviando ? 'Salvando…' : 'Registrar chegada'}</button>
    </form>
  )
}
