import { useEffect, useRef } from 'react'
import Icon from './Icon'
import Avatar from './Avatar'

type Pessoa = { id: string; nome: string; papel: 'admin' | 'porteiro'; ativo: boolean }

// Painel que sobe do rodapé (celular) ou abre no centro (PC) com as opções do porteiro.
export default function Folha({ pessoa, ocupado, onFechar, onAcao }: { pessoa: Pessoa; ocupado: boolean; onFechar: () => void; onAcao: (a: 'desativar' | 'reativar' | 'apagar') => void }) {
  const r = useRef<HTMLDialogElement>(null)
  useEffect(() => { r.current?.showModal() }, [])
  return (
    <dialog ref={r} className="folha" onCancel={onFechar} onClick={(e) => e.target === r.current && onFechar()}>
      <div className="corpo">
        <span className="alca" aria-hidden="true" />
        <div className="cab"><Avatar id={pessoa.id} nome={pessoa.nome} />
          <div><b>{pessoa.nome}</b><small>{pessoa.ativo ? 'Porteiro ativo' : 'Desativado: será apagado em 30 dias'}</small></div></div>
        {pessoa.ativo ? (
          <button type="button" disabled={ocupado} className="opcao" onClick={() => onAcao('desativar')}><Icon n="lock" /><span>Desativar<small>Bloqueia o acesso agora</small></span></button>
        ) : (
          <>
            <button type="button" disabled={ocupado} className="opcao" onClick={() => onAcao('reativar')}><Icon n="check" /><span>{ocupado ? 'Reativando…' : 'Reativar'}<small>Volta a poder entrar</small></span></button>
            <button type="button" disabled={ocupado} className="opcao perigo" onClick={() => onAcao('apagar')}><Icon n="alert" /><span>Apagar de vez<small>Remove a conta agora</small></span></button>
          </>
        )}
        <button type="button" className="cinza fechar" onClick={onFechar}>Fechar</button>
      </div>
    </dialog>
  )
}
