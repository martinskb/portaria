import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Cache em memória: id -> endereço assinado (50 min). "versao" força nova busca depois de trocar a foto.
const cache = new Map<string, { url: string | null; ate: number }>()
export const limparAvatar = (id: string) => cache.delete(id)

export default function Avatar({ id, nome, versao = 0, className = 'av' }: { id: string; nome: string; versao?: number; className?: string }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    const c = cache.get(id)
    if (c && c.ate > Date.now()) { setUrl(c.url); return }
    let vivo = true
    supabase.storage.from('avatares').createSignedUrl(`${id}.jpg`, 3600).then(({ data }) => {
      const u = data?.signedUrl ?? null
      cache.set(id, { url: u, ate: Date.now() + (u ? 50 * 60e3 : 60e3) })
      if (vivo) setUrl(u)
    })
    return () => { vivo = false }
  }, [id, versao])
  return url ? <img className={className} src={url} alt="" /> : <span className={className} aria-hidden="true">{nome.slice(0, 1).toUpperCase()}</span>
}
