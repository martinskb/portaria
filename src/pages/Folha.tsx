import { useEffect, useRef, useState, type FormEvent } from 'react'
import Icon from './Icon'
import Avatar from './Avatar'

type Pessoa = { id: string; nome: string; papel: 'admin' | 'porteiro'; ativo: boolean }

// Painel que sobe do rodapé (celular) ou abre no centro (PC) com as opções do porteiro.
export default function Folha({ pessoa, ocupado, onFechar, onAcao, onEditar }: { pessoa: Pessoa; ocupado: boolean; onFechar: () => void; onAcao: (a: 'desativar' | 'reativar' | 'apagar') => void; onEditar: (nome: string, senha: string) => Promise<boolean> }) {
  const r = useRef<HTMLDialogElement>(null)
  const [editando, setEditando] = useState(false)
  const [nome, setNome] = useState(pessoa.nome)
  const [senha, setSenha] = useState('')
  useEffect(() => { r.current?.showModal() }, [])

  async function salvar(e: FormEvent) {
    e.preventDefault()
    await onEditar(nome.trim(), senha)
  }

  return (
    <dialog ref={r} className="folha" onCancel={onFechar} onClick={(e) => e.target === r.current && onFechar()}>
      <div className="corpo">
        <span className="alca" aria-hidden="true" />
        <div className="cab"><Avatar id={pessoa.id} nome={pessoa.nome} className="av grande-av" />
          <div><b>{pessoa.nome}</b><small>{pessoa.ativo ? 'Porteiro ativo' : 'Desativado: será apagado em 30 dias'}</small></div></div>
        {editando ? (
          <form className="form" onSubmit={salvar}>
            <label className="in"><span>Nome (aparece nas encomendas)</span><input required maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} /></label>
            <label className="in"><span>Nova senha (deixe vazio para manter)</span><input type="text" minLength={6} autoComplete="off" placeholder="mínimo 6 caracteres" value={senha} onChange={(e) => setSenha(e.target.value)} /></label>
            <div className="botoes-linha">
              <button type="button" className="cinza" onClick={() => setEditando(false)}>Voltar</button>
              <button disabled={ocupado}>{ocupado ? 'Salvando…' : 'Salvar'}</button>
            </div>
          </form>
        ) : (
          <>
            <div className="grupo">
              <button type="button" disabled={ocupado} className="linha" onClick={() => setEditando(true)}><Icon n="user" /><span>Editar nome e senha</span><i aria-hidden="true">›</i></button>
              {pessoa.ativo ? (
                <button type="button" disabled={ocupado} className="linha" onClick={() => onAcao('desativar')}><Icon n="lock" /><span>Desativar acesso</span><i aria-hidden="true">›</i></button>
              ) : (
                <button type="button" disabled={ocupado} className="linha" onClick={() => onAcao('reativar')}><Icon n="check" /><span>{ocupado ? 'Reativando…' : 'Reativar acesso'}</span><i aria-hidden="true">›</i></button>
              )}
            </div>
            {!pessoa.ativo && <div className="grupo"><button type="button" disabled={ocupado} className="linha perigo" onClick={() => onAcao('apagar')}><Icon n="alert" /><span>Apagar de vez</span><i aria-hidden="true">›</i></button></div>}
            <button type="button" className="cinza fechar" onClick={onFechar}>Fechar</button>
          </>
        )}
      </div>
    </dialog>
  )
}
