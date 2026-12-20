import { useEffect, useState, type FormEvent } from 'react'
import { supabase, type Encomenda } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { DOMINIO } from '../lib/config'
import { useToast } from '../lib/toast'
import Icon from './Icon'
import Confirma from './Confirma'
import Folha from './Folha'
import Avatar from './Avatar'

// Aspas CSV; texto começando com = + - @ ganha ' na frente para o Excel não executar como fórmula.
const aspas = (v: string | null) => `"${(/^[=+\-@\t\r]/.test(v ?? '') ? "'" : '') + (v ?? '').replace(/"/g, '""')}"`
const data = (iso: string | null) => (iso ? new Date(iso).toLocaleString('pt-BR') : '')
type Pessoa = { id: string; nome: string; papel: 'admin' | 'porteiro'; ativo: boolean }

export default function Admin() {
  const { nomes, recarregar } = useAuth()
  const toast = useToast()
  const [novo, setNovo] = useState({ usuario: '', nome: '', senha: '' })
  const [criando, setCriando] = useState(false)
  const [baixando, setBaixando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [pergunta, setPergunta] = useState<'desativar' | 'apagar' | null>(null)
  const [sel, setSel] = useState<Pessoa | null>(null)
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null)

  async function carregarPessoas() {
    let r = await supabase.from('perfis').select('id, nome, papel, ativo').order('nome')
    // Banco ainda sem a coluna "ativo" (migração desativar.sql não rodada): lista sem ela.
    if (r.error) r = await supabase.from('perfis').select('id, nome, papel').order('nome') as typeof r
    if (r.error) return toast.erro(r.error.message)
    setPessoas((r.data as Pessoa[]).map((p) => ({ ...p, ativo: p.ativo ?? true })))
  }
  useEffect(() => { carregarPessoas() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function gerir(p: Pessoa, acao: 'desativar' | 'reativar' | 'apagar') {
    setOcupado(true)
    const { error } = await supabase.functions.invoke('criar-usuario', { body: { acao, id: p.id } })
    setOcupado(false)
    if (error) {
      const corpo = await (error as { context?: Response }).context?.json().catch(() => null)
      return toast.erro(corpo?.erro ?? error.message)
    }
    setSel(null)
    toast.ok({ desativar: `${p.nome} foi desativado`, reativar: `${p.nome} foi reativado`, apagar: `${p.nome} foi apagado` }[acao])
    carregarPessoas()
  }

  async function editar(p: Pessoa, nome: string, senha: string): Promise<boolean> {
    setOcupado(true)
    const { error } = await supabase.functions.invoke('criar-usuario', { body: { acao: 'editar', id: p.id, nome, senha: senha || undefined } })
    setOcupado(false)
    if (error) {
      const corpo = await (error as { context?: Response }).context?.json().catch(() => null)
      toast.erro(corpo?.erro ?? error.message)
      return false
    }
    toast.ok(senha ? `Dados de ${nome || p.nome} atualizados (senha trocada)` : `Dados de ${nome || p.nome} atualizados`)
    setSel(null); carregarPessoas(); recarregar()
    return true
  }

  async function exportar() {
    setBaixando(true)
    // Tudo que está guardado: retiradas dos últimos 30 dias (o resto some sozinho) e as ainda pendentes.
    // shortcut: o Supabase corta em 1000 linhas por consulta; 30 dias de portaria não chegam nisso.
    const { data: rows, error } = await supabase.from('encomendas').select('*').order('recebido_em')
    setBaixando(false)
    if (error) return toast.erro(`Não foi possível baixar: ${error.message}`)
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
    toast.ok(`Planilha baixada: ${rows.length} encomendas`)
  }

  async function criarPorteiro(e: FormEvent) {
    e.preventDefault()
    setCriando(true)
    const usuario = novo.usuario.trim().toLowerCase()
    const { error } = await supabase.functions.invoke('criar-usuario', { body: { email: usuario + DOMINIO, nome: novo.nome.trim(), senha: novo.senha } })
    setCriando(false)
    if (error) {
      const corpo = await (error as { context?: Response }).context?.json().catch(() => null)
      return toast.erro(corpo?.erro ?? error.message)
    }
    toast.ok(`Porteiro "${usuario}" criado. Já pode entrar com a senha definida.`)
    setNovo({ usuario: '', nome: '', senha: '' })
    recarregar()
    carregarPessoas()
  }

  return (
    <div className="estreita">
      <h1>Admin</h1>
      <div className="admin">
        <section className="cartao form">
          <h2>Planilha</h2>
          <button onClick={exportar} disabled={baixando}><Icon n="sheet" />{baixando ? 'Preparando…' : 'Baixar últimos 30 dias'}</button>
          <small>Traz tudo que está guardado: as retiradas dos últimos 30 dias e as encomendas ainda pendentes. As retiradas são apagadas sozinhas 30 dias depois da retirada. O arquivo contém dados pessoais (nomes e apartamentos): guarde com cuidado e apague depois de usar.</small>
        </section>
        <section className="cartao form">
          <h2>Porteiros</h2>
          <form className="form" onSubmit={criarPorteiro}>
            <label className="in"><span>Usuário</span><input required placeholder="joao" pattern="[a-z0-9._\-]{2,30}" title="Use só letras minúsculas, números, ponto, hífen ou _ (de 2 a 30 caracteres), sem espaço" autoCapitalize="none" autoCorrect="off" value={novo.usuario} onChange={(e) => setNovo({ ...novo, usuario: e.target.value.toLowerCase().replace(/\s/g, '') })} /></label>
            <label className="in"><span>Nome (aparece nas encomendas)</span><input required value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} /></label>
            <label className="in"><span>Senha (mínimo 6 caracteres)</span><input required minLength={6} value={novo.senha} onChange={(e) => setNovo({ ...novo, senha: e.target.value })} /></label>
            <button disabled={criando}><Icon n="check" />{criando ? 'Criando…' : 'Criar porteiro'}</button>
          </form>
          <h3 className="sub"><Icon n="users" />Cadastrados{pessoas && <span className="cont">{pessoas.length}</span>}</h3>
          {pessoas && (
            <ul className="pessoas">
              {pessoas.map((p) => (
                <li key={p.id}>
                  <button type="button" className="pessoa" onClick={() => p.papel === 'porteiro' && setSel(p)} aria-haspopup="dialog" disabled={p.papel !== 'porteiro'}>
                    <Avatar id={p.id} nome={p.nome} /><span className="nm">{p.nome}</span>
                    <span className={`pill ${!p.ativo ? 'off' : p.papel === 'admin' ? 'pend' : 'ok'}`}>{!p.ativo ? 'Desativado' : p.papel === 'admin' ? 'Admin' : 'Porteiro'}</span>
                    {p.papel === 'porteiro' && <span className="seta" aria-hidden="true">›</span>}
                  </button>
                </li>
              ))}
              {!pessoas.length && <li className="centro">Ninguém cadastrado</li>}
            </ul>
          )}
        </section>
      </div>
      {sel && <Folha pessoa={sel} ocupado={ocupado} onEditar={(n, s) => editar(sel, n, s)} onFechar={() => { setSel(null); setPergunta(null) }} onAcao={(ac) => (ac === 'reativar' ? gerir(sel, ac) : setPergunta(ac))} />}
      {sel && pergunta && (
        <Confirma perigo texto={pergunta === 'apagar' ? `Apagar ${sel.nome} de vez? Não dá para desfazer. As encomendas dele continuam registradas.` : `Desativar ${sel.nome}? Ele não consegue mais entrar e será apagado em 30 dias, a menos que você reative.`}
          ok={pergunta === 'apagar' ? 'Apagar' : 'Desativar'} onSim={() => { const ac = pergunta; setPergunta(null); gerir(sel, ac) }} onNao={() => setPergunta(null)} />
      )}
    </div>
  )
}
