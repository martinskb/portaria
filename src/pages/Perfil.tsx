import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { jpeg } from '../lib/image'
import { useToast } from '../lib/toast'
import Avatar, { limparAvatar } from './Avatar'
import Icon from './Icon'
import Letra from './Letra'

// Recorta o centro em quadrado 256x256.
async function quadrado(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const l = Math.min(bmp.width, bmp.height)
  const c = document.createElement('canvas'); c.width = c.height = 256
  c.getContext('2d')!.drawImage(bmp, (bmp.width - l) / 2, (bmp.height - l) / 2, l, l, 0, 0, 256, 256)
  bmp.close()
  return jpeg(c, 256, 256, 256, 0.8)
}

const jaInstalado = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

export default function Perfil({ id, nome, admin, versao, onFoto, onSair, onFechar }: { id: string; nome: string; admin: boolean; versao: number; onFoto: () => void; onSair: () => void; onFechar: () => void }) {
  const r = useRef<HTMLDialogElement>(null)
  const f = useRef<HTMLInputElement>(null)
  const toast = useToast()
  const [ocupado, setOcupado] = useState(false)
  const [passos, setPassos] = useState(false)
  useEffect(() => { r.current?.showModal() }, [])

  async function enviar(file?: File) {
    if (!file) return
    setOcupado(true)
    try {
      const { error } = await supabase.storage.from('avatares').upload(`${id}.jpg`, await quadrado(file), { contentType: 'image/jpeg', upsert: true })
      if (error) throw error
      limparAvatar(id); onFoto(); toast.ok('Foto de perfil atualizada')
    } catch (e) { toast.erro(`Não foi possível enviar a foto: ${(e as Error).message}`) }
    setOcupado(false)
  }
  async function remover() {
    setOcupado(true)
    const { error } = await supabase.storage.from('avatares').remove([`${id}.jpg`])
    setOcupado(false)
    if (error) return toast.erro(error.message)
    limparAvatar(id); onFoto(); toast.ok('Foto removida')
  }
  async function instalar() {
    const e = window.__instalar
    if (e) {
      await e.prompt()
      const { outcome } = await e.userChoice
      window.__instalar = undefined
      if (outcome === 'accepted') toast.ok('App instalado. Procure o ícone da Portaria na tela inicial.')
    } else setPassos((v) => !v)
  }

  const instalavel = !jaInstalado()
  return (
    <dialog ref={r} className="folha" onCancel={onFechar} onClick={(e) => e.target === r.current && onFechar()}>
      <div className="corpo">
        <span className="alca" aria-hidden="true" />
        <div className="perfil-topo">
          <button type="button" className="av-troca" disabled={ocupado} onClick={() => f.current?.click()} aria-label="Trocar foto de perfil">
            <Avatar id={id} nome={nome} versao={versao} className="av enorme" />
            <span className="cam"><Icon n="cam" /></span>
          </button>
          <b>{nome}</b>
          <small>{admin ? 'Administrador' : 'Porteiro'}</small>
        </div>
        <div><small>Tamanho da letra</small><Letra /></div>
        <input ref={f} type="file" accept="image/*" hidden onChange={(e) => { enviar(e.target.files?.[0]); e.target.value = '' }} />
        <div className="grupo">
          <button type="button" disabled={ocupado} className="linha" onClick={() => f.current?.click()}><Icon n="cam" /><span>{ocupado ? 'Enviando…' : 'Trocar foto'}</span><i aria-hidden="true">›</i></button>
          <button type="button" disabled={ocupado} className="linha" onClick={remover}><Icon n="user" /><span>Remover foto</span><i aria-hidden="true">›</i></button>
        </div>
        {instalavel && (
          <div className="grupo">
            <button type="button" className="linha" onClick={instalar}><Icon n="grid" /><span>Instalar o app<small>Abre em tela cheia, com ícone na tela inicial</small></span><i aria-hidden="true">›</i></button>
            {passos && (
              <div className="passos">
                {ehIOS()
                  ? <ol><li>Toque em <b>Compartilhar</b> (o quadrado com a seta, na barra do Safari).</li><li>Role e toque em <b>Adicionar à Tela de Início</b>.</li><li>Confirme em <b>Adicionar</b>.</li></ol>
                  : <ol><li>Toque nos <b>três pontinhos</b> do navegador.</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li></ol>}
              </div>
            )}
          </div>
        )}
        <div className="grupo"><button type="button" className="linha perigo" onClick={onSair}><Icon n="lock" /><span>Sair da conta</span><i aria-hidden="true">›</i></button></div>
        <button type="button" className="cinza fechar" onClick={onFechar}>Fechar</button>
      </div>
    </dialog>
  )
}
