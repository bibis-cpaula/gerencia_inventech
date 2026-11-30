import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { AtivoBadge, PerfilBadge } from '../components/Badges'
import Indicador from '../components/Indicador'
import { navegar } from '../router'
import { obterSessao, salvarSessao } from '../sessao'
import { formatarDia } from '../util'

/**
 * Quando o administrador altera o próprio cadastro, atualiza nome e perfil na barra superior.
 * Se ele mesmo se desativou, o backend encerra o login e a tela volta para o Login.
 */
export async function atualizarSessaoSeForEu(usuarioId) {
  const sessao = obterSessao()
  if (sessao?.usuario?.id !== usuarioId) return
  const usuario = await api.usuarioLogado().catch(() => null)
  if (usuario) salvarSessao({ ...sessao, usuario })
}

/** Confirmação antes de mudar a situação de alguém (e aviso extra quando é a própria conta). */
export function confirmarSituacao(u) {
  const proprio = obterSessao()?.usuario?.id === u.id
  const texto = u.ativo
    ? `Desativar o usuário ${u.nome}? Ele não poderá mais entrar no sistema.`
    : `Ativar o usuário ${u.nome}?`
  return confirm(proprio && u.ativo ? `${texto}\n\nAtenção: esta é a sua própria conta e você será desconectado.` : texto)
}

/** Tela 8 — Gerenciamento de Usuários (somente administrador; o backend também confere). */
export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [busca, setBusca] = useState('')
  const [perfil, setPerfil] = useState('')
  const [situacao, setSituacao] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [sucesso, setSucesso] = useState(null)
  const meuId = obterSessao()?.usuario?.id

  function carregar() {
    return api.listarUsuarios()
      .then((lista) => { setUsuarios(lista); setErro(null) })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }

  useEffect(() => { carregar() }, [])

  async function alternarSituacao(u) {
    if (!confirmarSituacao(u)) return
    setSucesso(null)
    try {
      await api.alterarAcessoUsuario(u, { ativo: !u.ativo })
      await atualizarSessaoSeForEu(u.id)
      await carregar()
      setSucesso(`Usuário ${u.nome} ${u.ativo ? 'desativado' : 'ativado'}.`)
    } catch (e) {
      setErro(e.message)
    }
  }

  const contar = (filtro) => (carregando ? null : usuarios.filter(filtro).length)
  const termo = busca.trim().toLowerCase()
  const visiveis = usuarios
    .filter((u) => !termo || u.nome.toLowerCase().includes(termo) || u.email.toLowerCase().includes(termo))
    .filter((u) => !perfil || u.perfil === perfil)
    .filter((u) => !situacao || (situacao === 'ativos') === u.ativo)

  return (
    <>
      <div className="titulo-pagina">
        <div>
          <h1>Gerenciamento de Usuários</h1>
          <p className="subtitulo">Gerencie os acessos e as permissões do sistema</p>
        </div>
        <a href="#/usuarios/novo" className="botao botao-primario">+ Novo Usuário</a>
      </div>

      <div className="indicadores indicadores-4">
        <Indicador rotulo="Total de usuários" valor={contar(() => true)} />
        <Indicador rotulo="Administradores" valor={contar((u) => u.perfil === 'ADMINISTRADOR')} />
        <Indicador rotulo="Operadores" valor={contar((u) => u.perfil === 'OPERADOR')} />
        <Indicador rotulo="Usuários inativos" valor={contar((u) => !u.ativo)} />
      </div>

      <div className="barra-ferramentas">
        <input type="search" className="campo-busca" placeholder="Buscar por nome ou e-mail..."
          aria-label="Buscar usuários" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select aria-label="Filtrar por perfil" value={perfil} onChange={(e) => setPerfil(e.target.value)}>
          <option value="">Todos os perfis</option>
          <option value="ADMINISTRADOR">Administradores</option>
          <option value="OPERADOR">Operadores</option>
        </select>
        <select aria-label="Filtrar por situação" value={situacao} onChange={(e) => setSituacao(e.target.value)}>
          <option value="">Ativos e inativos</option>
          <option value="ativos">Somente ativos</option>
          <option value="inativos">Somente inativos</option>
        </select>
      </div>

      <Aviso tipo="sucesso" texto={sucesso} />
      <Aviso tipo="erro" texto={erro} />

      <div className="cartao tabela-wrap">
        {visiveis.length > 0 && (
          <table className="tabela-responsiva tabela-cadastro">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Perfil</th>
                <th>Situação</th>
                <th>Data de cadastro</th>
                <th className="acoes"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((u) => (
                <tr key={u.id} className="linha-clicavel" onClick={() => navegar(`/usuarios/${u.id}`)}>
                  <td className="nome col-principal">
                    {u.nome} {u.id === meuId && <small className="texto-fraco">(você)</small>}
                  </td>
                  <td data-label="E-mail">{u.email}</td>
                  <td><PerfilBadge perfil={u.perfil} /></td>
                  <td className="col-situacao"><AtivoBadge ativo={u.ativo} /></td>
                  <td className="nowrap" data-label="Cadastro">{u.criadoEm ? formatarDia(u.criadoEm) : '—'}</td>
                  <td className="acoes" onClick={(e) => e.stopPropagation()}>
                    <a href={`#/usuarios/${u.id}`} className="botao botao-pequeno">Visualizar</a>
                    <a href={`#/usuarios/${u.id}/editar`} className="botao botao-pequeno">Editar</a>
                    <button className={`botao botao-pequeno ${u.ativo ? 'botao-perigo' : ''}`}
                      onClick={() => alternarSituacao(u)}>
                      {u.ativo ? 'Desativar' : 'Ativar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {carregando && <div className="vazio">Carregando...</div>}
        {!carregando && !erro && visiveis.length === 0 && <div className="vazio">Nenhum usuário encontrado.</div>}
      </div>
      <p className="rodape-tabela">Alterar perfil e redefinir senha: em <strong>Visualizar</strong>.</p>
    </>
  )
}
