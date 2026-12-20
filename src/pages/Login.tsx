import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { DOMINIO } from '../lib/config'
import Icon from './Icon'

export default function Login({ erro: erroPerfil }: { erro: string | null }) {
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [tremer, setTremer] = useState(0)

  async function entrar(e: FormEvent) {
    e.preventDefault()
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: usuario.trim().toLowerCase().split('@')[0] + DOMINIO, password: senha })
    setErro(!error ? null : error.code === 'invalid_credentials' ? 'Usuário ou senha incorretos' : `Erro: ${error.message}`)
    if (error) setTremer((n) => n + 1)
    setEnviando(false)
  }

  const msg = erro ?? erroPerfil
  return (
    <div className="entrada">
      <aside className="marca">
        <div className="logo-grande"><Icon n="box" /></div>
        <h1>Portaria</h1>
        <p>Controle de encomendas do condomínio, simples e sem papel.</p>
        <ul className="pontos">
          <li><Icon n="cam" />Foto de cada encomenda</li>
          <li><Icon n="check" />Baixa na hora da retirada</li>
          <li><Icon n="clock" />Histórico sempre à mão</li>
        </ul>
      </aside>
      <form key={tremer} className={`cartao-login${tremer ? ' tremer' : ''}`} onSubmit={entrar}>
        <h2>Entrar</h2>
        <p className="mut">Use o seu usuário e a sua senha.</p>
        <label className="in"><span>Usuário</span>
          <div className="campo"><Icon n="user" /><input required autoComplete="username" autoCapitalize="none" value={usuario} onChange={(e) => setUsuario(e.target.value.toLowerCase().replace(/\s/g, ''))} /></div>
        </label>
        <label className="in"><span>Senha</span>
          <div className="campo"><Icon n="lock" /><input required type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} /></div>
        </label>
        <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        {msg && <p className="erro" role="alert">{msg}</p>}
      </form>
    </div>
  )
}
