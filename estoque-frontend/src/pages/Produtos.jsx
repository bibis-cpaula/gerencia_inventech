import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { SituacaoBadge } from '../components/Badges'
import { navegar } from '../router'
import { ehAdministrador, useSessao } from '../sessao'
import { baixarCSV, formatarNumero, hojeISO } from '../util'

/** Tela 2 — Lista de produtos (estoque). */
export default function Produtos({ somenteBaixo }) {
  const admin = ehAdministrador(useSessao()?.usuario) // operador só consulta (o backend também confere)
  const [produtos, setProdutos] = useState([])
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  async function carregar(termo) {
    try {
      setProdutos(await api.listarProdutos(termo))
      setErro(null)
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  // RF03 — busca no servidor 300 ms depois que o usuário para de digitar
  useEffect(() => {
    const t = setTimeout(() => carregar(busca), 300)
    return () => clearTimeout(t)
  }, [busca])

  async function excluir(produto) {
    if (!confirm(`Excluir o produto ${produto.codigo} — ${produto.nome}?`)) return
    try {
      await api.excluirProduto(produto.id)
      carregar(busca)
    } catch (e) {
      setErro(e.message)
    }
  }

  const visiveis = somenteBaixo ? produtos.filter((p) => p.estoqueBaixo) : produtos
  const totalBaixo = produtos.filter((p) => p.estoqueBaixo).length

  // RF10 — exporta a lista exibida (com o filtro "Estoque baixo" vira a lista de reposição)
  function exportar() {
    baixarCSV(
      `${somenteBaixo ? 'reposicao' : 'produtos'}-${hojeISO()}.csv`,
      ['Código', 'Nome', 'Unidade', 'Quantidade', 'Estoque mínimo', 'Situação'],
      visiveis.map((p) => [p.codigo, p.nome, p.unidade, p.quantidade, p.estoqueMinimo,
        p.estoqueBaixo ? 'Estoque baixo' : 'Normal']),
    )
  }

  return (
    <>
      <div className="titulo-pagina">
        <div>
          <h1>Produtos</h1>
          <p className="subtitulo">Estoque atual de todos os itens cadastrados</p>
        </div>
        {admin && <a href="#/produtos/novo" className="botao botao-primario">+ Novo Produto</a>}
      </div>

      <div className="barra-ferramentas">
        <input
          type="search"
          className="campo-busca"
          placeholder="Buscar por código, nome ou descrição..."
          aria-label="Buscar produtos"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <div className="filtro-chips" role="group" aria-label="Filtrar por situação">
          <a href="#/produtos" className={!somenteBaixo ? 'chip ativo' : 'chip'}>
            Todos <span>{produtos.length}</span>
          </a>
          <a href="#/produtos?filtro=baixo" className={somenteBaixo ? 'chip ativo' : 'chip'}>
            Estoque baixo <span className={totalBaixo ? 'chip-alerta' : ''}>{totalBaixo}</span>
          </a>
        </div>
        <button className="botao" onClick={exportar} disabled={visiveis.length === 0}>Exportar CSV</button>
      </div>

      <Aviso tipo="erro" texto={erro} />

      <div className="cartao tabela-wrap">
        <table className="tabela-responsiva tabela-produtos">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nome</th>
              <th className="num">Quantidade</th>
              <th className="num">Estoque mínimo</th>
              <th>Situação</th>
              <th className="acoes"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((p) => (
              <tr key={p.id} className="linha-clicavel" onClick={() => navegar(`/produtos/${p.id}`)}>
                <td className="col-codigo"><span className="codigo">{p.codigo}</span></td>
                <td className="nome">{p.nome}</td>
                <td className="num col-qtd" data-label="Quantidade">
                  <strong className={p.estoqueBaixo ? 'texto-perigo' : ''}>{formatarNumero(p.quantidade)}</strong>
                  <small className="unidade">{p.unidade}</small>
                </td>
                <td className="num col-min texto-fraco" data-label="Mínimo">{formatarNumero(p.estoqueMinimo)}</td>
                <td className="col-situacao"><SituacaoBadge baixo={p.estoqueBaixo} /></td>
                <td className="acoes" onClick={(e) => e.stopPropagation()}>
                  {admin ? (
                    <>
                      <a href={`#/produtos/${p.id}/editar`} className="botao botao-pequeno">Editar</a>
                      <button className="botao botao-pequeno botao-perigo" onClick={() => excluir(p)}>Excluir</button>
                    </>
                  ) : (
                    <a href={`#/movimentar?produto=${p.id}`} className="botao botao-pequeno">Movimentar</a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {carregando && <div className="vazio">Carregando...</div>}
        {!carregando && !erro && visiveis.length === 0 && (
          <div className="vazio">
            {busca ? 'Nenhum produto encontrado para essa busca.'
              : somenteBaixo ? 'Nenhum produto com estoque baixo.'
                : 'Nenhum produto cadastrado ainda.'}
          </div>
        )}
      </div>
    </>
  )
}
