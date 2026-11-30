import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { AtivoBadge } from '../components/Badges'
import Indicador from '../components/Indicador'
import { navegar } from '../router'
import { formatarCnpj, limparCnpj } from '../util'

const vazio = <span className="texto-fraco">—</span>

/** Tela 7 — Fornecedores: fabricantes e fornecedores das pastilhas (somente administrador). */
export default function Fornecedores() {
  const [fornecedores, setFornecedores] = useState([])
  const [busca, setBusca] = useState('')
  const [situacao, setSituacao] = useState('')
  const [ordem, setOrdem] = useState('az')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [sucesso, setSucesso] = useState(null)

  function carregar() {
    return api.listarFornecedores()
      .then((lista) => { setFornecedores(lista); setErro(null) })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }

  useEffect(() => { carregar() }, [])

  async function alternarSituacao(f) {
    const acao = f.ativo ? 'Desativar' : 'Ativar'
    if (!confirm(`${acao} o fornecedor ${f.nome}?`)) return
    setSucesso(null)
    try {
      await api.alterarSituacaoFornecedor(f, !f.ativo)
      await carregar()
      setSucesso(`Fornecedor ${f.nome} ${f.ativo ? 'desativado' : 'ativado'}.`)
    } catch (e) {
      setErro(e.message)
    }
  }

  const ativos = fornecedores.filter((f) => f.ativo).length
  const termo = busca.trim().toLowerCase()
  const termoCnpj = limparCnpj(busca)
  const visiveis = fornecedores
    .filter((f) => !termo || f.nome.toLowerCase().includes(termo) || (termoCnpj && f.cnpj?.includes(termoCnpj)))
    .filter((f) => !situacao || (situacao === 'ativos') === f.ativo)
    .sort((a, b) => (ordem === 'az' ? 1 : -1) * a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <>
      <div className="titulo-pagina">
        <div>
          <h1>Fornecedores</h1>
          <p className="subtitulo">Gerencie os fabricantes e fornecedores de materiais</p>
        </div>
        <a href="#/fornecedores/novo" className="botao botao-primario">+ Novo Fornecedor</a>
      </div>

      <div className="indicadores">
        <Indicador rotulo="Total de fornecedores" valor={carregando ? null : fornecedores.length} />
        <Indicador rotulo="Fornecedores ativos" valor={carregando ? null : ativos} />
        <Indicador rotulo="Fornecedores inativos" valor={carregando ? null : fornecedores.length - ativos} />
      </div>

      <div className="barra-ferramentas">
        <input type="search" className="campo-busca" placeholder="Buscar por nome ou CNPJ..."
          aria-label="Buscar fornecedores" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <div className="filtro-chips" role="group" aria-label="Filtrar por situação">
          {[['', 'Todos', fornecedores.length], ['ativos', 'Ativos', ativos], ['inativos', 'Inativos', fornecedores.length - ativos]]
            .map(([valor, rotulo, total]) => (
              <button key={valor} type="button" className={situacao === valor ? 'chip ativo' : 'chip'}
                aria-pressed={situacao === valor} onClick={() => setSituacao(valor)}>
                {rotulo} <span>{total}</span>
              </button>
            ))}
        </div>
        <select aria-label="Ordenar" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
          <option value="az">Nome (A a Z)</option>
          <option value="za">Nome (Z a A)</option>
        </select>
      </div>

      <Aviso tipo="sucesso" texto={sucesso} />
      <Aviso tipo="erro" texto={erro} />

      <div className="cartao tabela-wrap">
        {visiveis.length > 0 && (
          <table className="tabela-responsiva tabela-cadastro">
            <thead>
              <tr>
                <th>Nome do fornecedor</th>
                <th>CNPJ</th>
                <th>Contato</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Situação</th>
                <th className="acoes"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((f) => (
                <tr key={f.id} className="linha-clicavel" onClick={() => navegar(`/fornecedores/${f.id}`)}>
                  <td className="nome col-principal">{f.nome}</td>
                  <td className="nowrap" data-label="CNPJ">{f.cnpj ? formatarCnpj(f.cnpj) : vazio}</td>
                  <td data-label="Contato">{f.contato ?? vazio}</td>
                  <td className="nowrap" data-label="Telefone">{f.telefone ?? vazio}</td>
                  <td data-label="E-mail">{f.email ?? vazio}</td>
                  <td className="col-situacao"><AtivoBadge ativo={f.ativo} /></td>
                  <td className="acoes" onClick={(e) => e.stopPropagation()}>
                    <a href={`#/fornecedores/${f.id}`} className="botao botao-pequeno">Visualizar</a>
                    <a href={`#/fornecedores/${f.id}/editar`} className="botao botao-pequeno">Editar</a>
                    <button className={`botao botao-pequeno ${f.ativo ? 'botao-perigo' : ''}`}
                      onClick={() => alternarSituacao(f)}>
                      {f.ativo ? 'Desativar' : 'Ativar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {carregando && <div className="vazio">Carregando...</div>}
        {!carregando && !erro && visiveis.length === 0 && (
          <div className="vazio">
            {fornecedores.length === 0 ? 'Nenhum fornecedor cadastrado ainda.' : 'Nenhum fornecedor encontrado.'}
          </div>
        )}
      </div>
    </>
  )
}
