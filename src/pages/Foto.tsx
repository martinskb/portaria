import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Todas as fotos pedidas no mesmo instante saem numa chamada só (antes era uma por item da lista).
const cache = new Map<string, { url: string; ate: number }>()
let fila = new Map<string, ((u?: string) => void)[]>()
function assinar(path: string) {
  return new Promise<string | undefined>((ok) => {
    const c = cache.get(path)
    if (c && c.ate > Date.now()) return ok(c.url)
    if (!fila.size) setTimeout(async () => {
      const lote = fila
      fila = new Map()
      const { data } = await supabase.storage.from('encomendas').createSignedUrls([...lote.keys()], 3600)
      const urls = new Map((data ?? []).map((d) => [d.path, d.signedUrl]))
      lote.forEach((avisar, p) => {
        const url = urls.get(p) || undefined
        if (url) cache.set(p, { url, ate: Date.now() + 50 * 60e3 })
        avisar.forEach((f) => f(url))
      })
    }, 0)
    fila.set(path, [...(fila.get(path) ?? []), ok])
  })
}

export default function Foto({ path, className }: { path: string; className?: string }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    let vivo = true
    assinar(path).then((u) => { if (vivo) setUrl(u) })
    return () => { vivo = false }
  }, [path])
  return url ? <img className={className} src={url} alt="Foto da encomenda" loading="lazy" /> : <div className={className} />
}
