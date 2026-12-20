import { useEffect } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/auth'
import Login from './pages/Login'
import Registrar from './pages/Registrar'
import Lista, { limparCache } from './pages/Lista'
import Detalhe from './pages/Detalhe'
import Admin from './pages/Admin'
import Icon from './pages/Icon'

export default function App() {
  const { perfil, isAdmin, carregando, erro } = useAuth()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname]) // tela nova começa no topo, não onde a anterior parou
  if (carregando) return <div className="splash" role="status" aria-busy="true"><i><Icon n="box" /></i>Portaria</div>
  if (!perfil) return <Login erro={erro} />
  return (
    <div className="app">
      <header className="topo">
        <Icon n="box" /><b>Portaria</b>
        <span className="eu">{perfil.nome}</span>
        <button className="link" onClick={() => { limparCache(); supabase.auth.signOut() }}>Sair</button>
      </header>
      <nav className="nav">
        <NavLink to="/" end><Icon n="box" />Pendentes</NavLink>
        <NavLink to="/nova"><Icon n="cam" />Registrar</NavLink>
        <NavLink to="/historico"><Icon n="clock" />Histórico</NavLink>
        {isAdmin && <NavLink to="/admin"><Icon n="grid" />Admin</NavLink>}
      </nav>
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
