import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase'

export type Perfil = { id: string; condominio_id: string; nome: string; papel: 'admin' | 'porteiro' }
type Ctx = {
  perfil: Perfil | null
  isAdmin: boolean
  nomes: Record<string, string> // id do perfil -> nome
  carregando: boolean
  erro: string | null
  recarregar: () => Promise<void>
}
const vazio: Ctx = { perfil: null, isAdmin: false, nomes: {}, carregando: true, erro: null, recarregar: async () => {} }
const AuthCtx = createContext<Ctx>(vazio)
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthCtx)

async function buscar(userId?: string): Promise<Omit<Ctx, 'recarregar'>> {
  if (!userId) return { ...vazio, carregando: false }
  const [p, ps] = await Promise.all([
    supabase.from('perfis').select('*').eq('id', userId).maybeSingle(),
    supabase.from('perfis').select('id, nome'),
  ])
  return {
    perfil: p.data, isAdmin: p.data?.papel === 'admin',
    nomes: Object.fromEntries((ps.data ?? []).map((x) => [x.id, x.nome])),
    carregando: false,
    erro: p.error?.message ?? (p.data ? null : 'Usuário sem perfil. Fale com o administrador.'),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<Ctx, 'recarregar'>>(vazio)
  const recarregar = async () => {
    const { data } = await supabase.auth.getSession()
    setState(await buscar(data.session?.user.id))
  }

  useEffect(() => {
    // Callback sem await: o supabase-js trava se fizer chamadas dentro dele.
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { buscar(s?.user.id).then((n) => setState((prev) => (s && n.erro && prev.perfil ? prev : n))) })
    return () => data.subscription.unsubscribe()
  }, [])

  return <AuthCtx.Provider value={{ ...state, recarregar }}>{children}</AuthCtx.Provider>
}
