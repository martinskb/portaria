import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Foto({ path, className }: { path: string; className?: string }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    supabase.storage.from('encomendas').createSignedUrl(path, 3600).then(({ data }) => setUrl(data?.signedUrl))
  }, [path])
  return url ? <img className={className} src={url} alt="Foto da encomenda" loading="lazy" /> : <div className={className} />
}
