import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { jpeg } from '../lib/image'
import { useToast } from '../lib/toast'
import Avatar, { limparAvatar } from './Avatar'
import Icon from './Icon'

// Recorta o centro em quadrado 256x256.
async function quadrado(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const l = Math.min(bmp.width, bmp.height)
  const c = document.createElement('canvas'); c.width = c.height = 256
  c.getContext('2d')!.drawImage(bmp, (bmp.width - l) / 2, (bmp.height - l) / 2, l, l, 0, 0, 256, 256)
  bmp.close()
  return jpeg(c, 256, 256, 256, 0.8)
}

export default function Perfil({ id, nome, admin, versao, onFoto, onSair, onFechar }: { id: string; nome: string; admin: boolean; versao: number; onFoto: () => void; onSair: () => void; onFechar: () => void }) {
  const r = useRef<HTMLDialogElement>(null)
  const f = useRef<HTMLInputElement>(null)
  const toast = useToast()
  const [ocupado, setOcupado] = useState(false)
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

  return (
    <dialog ref={r} className="folha" onCancel={onFechar} onClick={(e) => e.target === r.current && onFechar()}>
      <div className="corpo">
        <span className="alca" aria-hidden="true" />
        <div className="cab perfil-cab">
          <Avatar id={id} nome={nome} versao={versao} className="av grande-av" />
          <div><b>{nome}</b><small>{admin ? 'Administrador' : 'Porteiro'}</small></div>
        </div>
        <input ref={f} type="file" accept="image/*" hidden onChange={(e) => { enviar(e.target.files?.[0]); e.target.value = '' }} />
        <button type="button" disabled={ocupado} className="opcao" onClick={() => f.current?.click()}><Icon n="cam" /><span>{ocupado ? 'Enviando…' : 'Trocar foto de perfil'}<small>Escolha da galeria ou tire uma foto</small></span></button>
        <button type="button" disabled={ocupado} className="opcao" onClick={remover}><Icon n="user" /><span>Remover foto<small>Volta a mostrar a inicial do nome</small></span></button>
        <button type="button" className="opcao perigo" onClick={onSair}><Icon n="lock" /><span>Sair<small>Encerra a sessão neste aparelho</small></span></button>
        <button type="button" className="cinza fechar" onClick={onFechar}>Fechar</button>
      </div>
    </dialog>
  )
}
