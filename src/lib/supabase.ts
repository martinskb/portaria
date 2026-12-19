import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)

export type Encomenda = {
  id: string
  condominio_id: string
  apartamento: string
  destinatario: string
  transportadora: string | null
  observacao: string | null
  foto_path: string
  recebido_por: string
  recebido_em: string
  retirado_por_nome: string | null
  retirado_apartamento: string | null
  retirado_em: string | null
  baixa_por: string | null
}
