import { useState, type FormEvent } from 'react'
import { supabase, type Encomenda } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { DOMINIO } from '../lib/config'
import Icon from './Icon'

// Aspas CSV; texto começando com = + - @ ganha ' na frente para o Excel não executar como fórmula.
const aspas = (v: string | null) => `"${(/^[=+\-@\t\r]/.test(v ?? '') ? "'" : '') + (v ?? '').replace(/"/g, '""')}"`
const data = (iso: string | null) => (iso ? new Date(iso).toLocaleString('pt-BR') : '')

export default function Admin() {
  const { nomes, recarregar } = useAuth()
  const [erro, setErro] = useState<string | null>(null)
  const [novo, setNovo] = useState({ usuario: '', nome: '', senha: '' })
  const [ok, setOk] = useState<string | null>(null)

  async function exportar() {
    setErro(null)
    // Tudo que está guardado: retiradas dos últimos 30 dias (o resto some sozinho) e as ainda pendentes.
    // shortcut: o Supabase corta em 1000 linhas por consulta; 30 dias de portaria não chegam nisso.
    const { data: rows, error } = await supabase.from('encomendas').select('*').order('recebido_em')
    if (error) return setErro(error.message)
    const linhas = [['Chegada', 'Apartamento', 'Para', 'Transportadora', 'Observação', 'Recebida por', 'Retirada em', 'Retirada por', 'Apto de quem retirou', 'Baixa por']]
      .concat((rows as Encomenda[]).map((e) => [data(e.recebido_em), e.apartamento, e.destinatario, e.transportadora ?? '', e.observacao ?? '',
        nomes[e.recebido_por] ?? '', data(e.retirado_em), e.retirado_por_nome ?? '', e.retirado_apartamento ?? '', nomes[e.baixa_por ?? ''] ?? '']))
    // BOM + ';' para o Excel em português abrir com acentos e colunas certas.
    const csv = '﻿' + linhas.map((l) => l.map(aspas).join(';')).join('\r\n')
    const a_ = document.createElement('a')
    a_.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a_.download = `encomendas-${new Date().toISOString().slice(0, 10)}.csv`
    a_.click()
    URL.revokeObjectURL(a_.href)
  }

  async function criarPorteiro(e: FormEvent) {
    e.preventDefault()
    setErro(null); setOk(null)
    const usuario = novo.usuario.trim().toLowerCase()
    const { error } = await supabase.functions.invoke('criar-usuario', { body: { email: usuario + DOMINIO, nome: novo.nome.trim(), senha: novo.senha } })
    if (error) {
      const corpo = await (error as { context?: Response }).context?.json().catch(() => null)
      return setErro(corpo?.erro ?? error.message)
    }
    setOk(`Porteiro "${usuario}" criado. Entra com esse usuário e a senha que você definiu.`)
    setNovo({ usuario: '', nome: '', senha: '' })
    recarregar()
  }

  return (
    <div className="estreita">
      <h1>Admin</h1>
      <div className="admin">
        <section className="cartao form">
          <h2>Planilha</h2>
          <button onClick={exportar}><Icon n="sheet" />Baixar últimos 30 dias</button>
          <small>Traz tudo que está guardado: as retiradas dos últimos 30 dias e as encomendas ainda pendentes. As retiradas são apagadas sozinhas 30 dias depois da retirada.</small>
        </section>
        <section className="cartao form">
          <h2>Porteiros</h2>
          <form className="form" onSubmit={criarPorteiro}>
            <label className="in"><span>Usuário</span><input required placeholder="joao" pattern="[a-z0-9._\-]{2,30}" title="Letras minúsculas e números, sem espaço" autoCapitalize="none" value={novo.usuario} onChange={(e) => setNovo({ ...novo, usuario: e.target.value })} /></label>
            <label className="in"><span>Nome (aparece nas encomendas)</span><input required value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} /></label>
            <label className="in"><span>Senha (mínimo 6 caracteres)</span><input required minLength={6} value={novo.senha} onChange={(e) => setNovo({ ...novo, senha: e.target.value })} /></label>
            <button>Criar porteiro</button>
          </form>
          {ok && <p className="ok">{ok}</p>}
          <small>Já cadastrados: {Object.values(nomes).join(', ')}</small>
        </section>
      </div>
      {erro && <p className="erro">{erro}</p>}
    </div>
  )
}
