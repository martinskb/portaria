import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/auth'
import Login from './pages/Login'
import Registrar from './pages/Registrar'
import Lista, { limparCache } from './pages/Lista'
import Detalhe from './pages/Detalhe'
import Admin from './pages/Admin'
import Icon from './pages/Icon'
import Avatar from './pages/Avatar'
import Perfil from './pages/Perfil'
import Ajuda from './pages/Ajuda'

export default function App() {
  const { perfil, isAdmin, carregando, erro } = useAuth()
  const { pathname, state } = useLocation()
  const nav = useNavigate()
  // Abas se comportam como apps nativos: de Pendentes, a aba abre "por cima" (voltar volta a Pendentes);
  // entre abas troca no lugar, sem empilhar; voltar em Pendentes sai do app.
  const aba = (destino: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    if (destino === pathname) return window.scrollTo({ top: 0, behavior: 'smooth' })
    const idx = (history.state?.idx as number | undefined) ?? 0
    if (destino === '/') return state?.desdeHome && idx > 0 ? nav(-1) : nav('/', { replace: true })
    if (pathname === '/') return nav(destino, { state: { desdeHome: true } })
    nav(destino, { replace: true, state })
  }
  const passo: number = (pathname === '/nova' && state?.passo) || 0 // no meio do registro a barra some: só há um caminho
  const [ajuda, setAjuda] = useState(() => !localStorage.getItem('portaria-ajuda')) // abre sozinha na primeira vez
  const [perfilAberto, setPerfilAberto] = useState(false)
  const [versaoFoto, setVersaoFoto] = useState(0)
  useEffect(() => { window.scrollTo(0, 0) }, [pathname]) // tela nova começa no topo, não onde a anterior parou
  if (carregando) return <div className="splash" role="status" aria-busy="true"><i><Icon n="box" /></i>Portaria</div>
  if (!perfil) return <Login erro={erro} />
  return (
    <div className={`app${passo ? ' foco' : ''}`}>
      {!passo && <header className="topo">
        <span className="nome-app"><Icon n="box" /><b>Portaria</b></span>
        <button className="ajuda-bt" onClick={() => setAjuda(true)}><Icon n="help" />Ajuda</button>
        <button className="eu-bt" onClick={() => setPerfilAberto(true)} aria-label="Abrir meu perfil">
          <span className="eu">{perfil.nome}</span><Avatar id={perfil.id} nome={perfil.nome} versao={versaoFoto} className="av peq" />
        </button>
      </header>}
      {ajuda && <Ajuda onFechar={() => { localStorage.setItem('portaria-ajuda', '1'); setAjuda(false) }} />}
      {perfilAberto && <Perfil id={perfil.id} nome={perfil.nome} admin={isAdmin} versao={versaoFoto} onFoto={() => setVersaoFoto((v) => v + 1)} onFechar={() => setPerfilAberto(false)} onSair={() => { setPerfilAberto(false); limparCache(); supabase.auth.signOut() }} />}
      {!passo && <nav className="nav">
        <span className="nome-app so-pc"><Icon n="box" /><b>Portaria</b></span>
        <Link to="/nova" onClick={aba('/nova')} className="gigante so-pc"><Icon n="cam" />Chegou encomenda</Link>
        <NavLink to="/" end onClick={aba("/")}><Icon n="box" />Início</NavLink>
        <NavLink to="/nova" onClick={aba("/nova")} className={({ isActive }) => `so-cel${isActive ? ' active' : ''}`}><Icon n="cam" />Chegou</NavLink>
        <NavLink to="/historico" onClick={aba("/historico")}><Icon n="clock" />Entregues</NavLink>
        {isAdmin && <NavLink to="/admin" onClick={aba("/admin")}><Icon n="grid" />Admin</NavLink>}
      </nav>}
      <main key={pathname}>
        <Routes>
          <Route path="/" element={<Lista modo="pendentes" />} />
          <Route path="/historico" element={<Lista modo="historico" />} />
          <Route path="/nova" element={<Registrar />} />
          <Route path="/e/:id" element={<Detalhe />} />
          {isAdmin && <Route path="/admin" element={<Admin />} />}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  )
}
