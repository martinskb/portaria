import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { DOMINIO } from '../lib/config'

export default function Login({ erro: erroPerfil }: { erro: string | null }) {
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function entrar(e: FormEvent) {
    e.preventDefault()
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: usuario.trim().toLowerCase() + DOMINIO, password: senha })
    setErro(!error ? null : error.code === 'invalid_credentials' ? 'Usuário ou senha incorretos' : `Erro: ${error.message}`)
    setEnviando(false)
  }

  return (
    <form className="login" onSubmit={entrar}>
      <h1>📦 Portaria</h1>
      <input placeholder="Usuário" autoComplete="username" autoCapitalize="none" required value={usuario} onChange={(e) => setUsuario(e.target.value)} />
      <input type="password" placeholder="Senha" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {(erro ?? erroPerfil) && <p className="erro">{erro ?? erroPerfil}</p>}
    </form>
  )
}
