import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { comprimir, jpeg } from '../lib/image'

// Câmera ao vivo em tela cheia. O navegador pede a permissão sozinho; se negar (ou não houver câmera,
// ou a página não for https), oferece escolher/tirar a foto pelo seletor do celular.
export default function Camera({ onFoto, onFechar }: { onFoto: (b: Blob) => void; onFechar: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let stream: MediaStream | undefined
    let ativo = true
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } }, audio: false })
      .then((s) => {
        if (!ativo) return s.getTracks().forEach((t) => t.stop())
        stream = s
        video.current!.srcObject = s
      })
      .catch(() => setErro('Não consegui abrir a câmera. Permita o acesso à câmera nas configurações do navegador, ou use o botão abaixo.'))
    if (!navigator.mediaDevices) setTimeout(() => setErro('Câmera indisponível neste aparelho. Use o botão abaixo.'), 0)
    return () => { ativo = false; stream?.getTracks().forEach((t) => t.stop()) }
  }, [])

  async function tirar() {
    const v = video.current!
    if (v.videoWidth) onFoto(await jpeg(v, v.videoWidth, v.videoHeight))
  }

  // Portal no body: dentro do <main> animado, o position:fixed ficaria preso ao tamanho do conteúdo, não da tela.
  return createPortal(
    <div className="camera">
      {erro ? <p className="erro-cam">{erro}</p> : <video ref={video} autoPlay playsInline muted />}
      <div className="camera-botoes">
        {erro ? (
          <label className="botao">
            Escolher foto
            <input type="file" accept="image/*" capture="environment" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) onFoto(await comprimir(f)) }} />
          </label>
        ) : <button type="button" className="disparo" onClick={tirar}><i aria-hidden="true" />Tirar foto</button>}
        <button type="button" className="cinza" onClick={onFechar}>Voltar</button>
      </div>
    </div>,
    document.body,
  )
}
