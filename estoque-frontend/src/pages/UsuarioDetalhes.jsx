import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { AtivoBadge, PerfilBadge } from '../components/Badges'
import { formatarData } from '../util'
import { atualizarSessaoSeForEu, confirmarSituacao } from './Usuarios'

const PERMISSOES = [
  ['Dashboard e consulta do estoque', true],
  ['Registrar entradas e saídas', true],
  ['Consultar movimentações e alertas', true],
  ['Cadastrar, editar e excluir pastilhas', false],
  ['Estornar movimentações', false],
  ['Gerenciar fornecedores', false],
  ['Gerenciar usuários', false],
]

/** Detalhes de um usuário: alterar perfil, ativar/desativar e redefinir senha. */
export default function UsuarioDetalhes({ id }) {
  const [usuario, setUsuario] = useState(null)
  const [erro, setErro] = useState(null)
  const [sucesso, setSucesso] = useState(null)
  const [redefinindo, setRedefinindo] = useState(false)
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    api.buscarUsuario(id).then(setUsuario).catch((e) => setErro(e.message))
  }, [id])

  async function alterar(mudancas, mensagem) {
    setErro(null)
    setSucesso(null)
    try {
      setUsuario(await api.alterarAcessoUsuario(usuario, mudancas))
      await atualizarSessaoSeForEu(usuario.id)
      setSucesso(mensagem)
    } catch (e) {
      setErro(e.message)
    }
  }

  function alterarPerfil() {
    const novo = usuario.perfil === 'ADMINISTRADOR' ? 'OPERADOR' : 'ADMINISTRADOR'
    const rotulo = novo === 'ADMINISTRADOR' ? 'Administrador' : 'Operador'
    if (!confirm(`Alterar o perfil de ${usuario.nome} para ${rotulo}?`)) return
    alterar({ perfil: novo }, `Perfil alterado para ${rotulo}.`)
  }

  function alternarSituacao() {
    if (!confirmarSituacao(usuario)) return
    alterar({ ativo: !usuario.ativo }, usuario.ativo ? 'Usuário desativado.' : 'Usuário ativado.')
  }

  async function redefinirSenha(e) {
    e.preventDefault()
    setErro(null)
    setSucesso(null)
    if (senha.length < 8) return setErro('A nova senha deve ter pelo menos 8 caracteres.')
    if (senha !== confirmacao) return setErro('A confirmação não é igual à nova senha.')
    setEnviando(true)
    try {
      await api.redefinirSenha(usuario.id, senha)
      setSucesso('Senha redefinida. Os logins abertos deste usuário foram encerrados.')
      setRedefinindo(false)
      setSenha('')
      setConfirmacao('')
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  if (!usuario) {
    return (
      <>
        <a href="#/usuarios" className="voltar">← Usuários</a>
        {erro ? <Aviso tipo="erro" texto={erro} /> : <div className="vazio">Carregando...</div>}
      </>
    )
  }

  const u = usuario
  const admin = u.perfil === 'ADMINISTRADOR'

  return (
    <>
      <a href="#/usuarios" className="voltar">← Usuários</a>

      <div className="titulo-pagina">
        <div>
          <PerfilBadge perfil={u.perfil} /> <AtivoBadge ativo={u.ativo} />
          <h1 className="titulo-com-badge">{u.nome}</h1>
        </div>
        <div className="grupo-botoes">
          <a href={`#/usuarios/${u.id}/editar`} className="botao">Editar</a>
          <button className="botao" onClick={alterarPerfil}>
            Tornar {admin ? 'operador' : 'administrador'}
          </button>
          {!redefinindo && <button className="botao" onClick={() => setRedefinindo(true)}>Redefinir senha</button>}
          <button className={`botao ${u.ativo ? 'botao-perigo' : 'botao-primario'}`} onClick={alternarSituacao}>
            {u.ativo ? 'Desativar' : 'Ativar'}
          </button>
        </div>
      </div>

      <Aviso tipo="sucesso" texto={sucesso} />
      <Aviso tipo="erro" texto={erro} />

      {redefinindo && (
        <form className="cartao formulario formulario-secao formulario-estreito" onSubmit={redefinirSenha} noValidate>
          <h2>Redefinir senha</h2>
          <p className="texto-fraco">
            A senha atual não é exibida. Defina uma nova e informe-a ao usuário; quem estiver logado com a
            senha antiga precisará entrar de novo.
          </p>
          <label>
            Nova senha *
            <input type="password" minLength={8} maxLength={72} autoComplete="new-password" autoFocus
              value={senha} onChange={(e) => setSenha(e.target.value)} />
          </label>
          <label>
            Confirmação *
            <input type="password" maxLength={72} autoComplete="new-password"
              value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
          </label>
          <div className="rodape-formulario">
            <button type="button" className="botao" onClick={() => setRedefinindo(false)}>Cancelar</button>
            <button type="submit" className="botao botao-primario" disabled={enviando}>
              {enviando ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </div>
        </form>
      )}

      <dl className="cartao detalhes">
        <div><dt>E-mail</dt><dd>{u.email}</dd></div>
        <div><dt>Perfil de acesso</dt><dd>{admin ? 'Administrador' : 'Operador'}</dd></div>
        <div><dt>Situação</dt><dd>{u.ativo ? 'Ativo' : 'Inativo (não consegue entrar)'}</dd></div>
        <div><dt>Data de cadastro</dt><dd>{u.criadoEm ? formatarData(u.criadoEm) : '—'}</dd></div>
      </dl>

      <div className="secao-titulo">
        <h2>Permissões do perfil</h2>
      </div>
      <div className="cartao tabela-wrap">
        <table>
          <thead>
            <tr><th>Funcionalidade</th><th>Acesso</th></tr>
          </thead>
          <tbody>
            {PERMISSOES.map(([funcao, operadorPode]) => (
              <tr key={funcao}>
                <td>{funcao}</td>
                <td>
                  {admin || operadorPode
                    ? <span className="texto-sucesso">✓ Sim</span>
                    : <span className="texto-fraco">— Não</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
