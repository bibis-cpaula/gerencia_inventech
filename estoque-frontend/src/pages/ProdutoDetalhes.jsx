import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { QuantidadeMovimentada, SituacaoBadge, TipoBadge } from '../components/Badges'
import { navegar } from '../router'
import { ehAdministrador, useSessao } from '../sessao'
import { formatarData, formatarNumero } from '../util'

/** Tela 3 — Detalhes de um produto, com as movimentações recentes. */
export default function ProdutoDetalhes({ id }) {
  const admin = ehAdministrador(useSessao()?.usuario)
  const [produto, setProduto] = useState(null)
  const [movimentacoes, setMovimentacoes] = useState([])
  const [erro, setErro] = useState(null)

  useEffect(() => {
    Promise.all([api.buscarProduto(id), api.listarMovimentacoes({ produtoId: id })])
      .then(([p, m]) => {
        setProduto(p)
        setMovimentacoes(m)
      })
      .catch((e) => setErro(e.message))
  }, [id])

  async function excluir() {
    if (!confirm(`Excluir o produto ${produto.codigo} — ${produto.nome}?`)) return
    try {
      await api.excluirProduto(produto.id)
      navegar('/produtos')
    } catch (e) {
      setErro(e.message)
    }
  }

  if (!produto) {
    return (
      <>
        <a href="#/produtos" className="voltar">← Produtos</a>
        {erro ? <Aviso tipo="erro" texto={erro} /> : <div className="vazio">Carregando...</div>}
      </>
    )
  }

  return (
    <>
      <a href="#/produtos" className="voltar">← Produtos</a>

      <div className="titulo-pagina">
        <div>
          <span className="codigo">{produto.codigo}</span>
          <h1>{produto.nome}</h1>
        </div>
        <div className="grupo-botoes">
          <a href={`#/movimentar?produto=${produto.id}`} className="botao botao-primario">Movimentar estoque</a>
          {admin && <a href={`#/produtos/${produto.id}/editar`} className="botao">Editar produto</a>}
          {admin && <button className="botao botao-perigo" onClick={excluir}>Excluir produto</button>}
        </div>
      </div>

      <Aviso tipo="erro" texto={erro} />

      <div className="indicadores">
        <div className={`cartao indicador ${produto.estoqueBaixo ? 'indicador-alerta' : ''}`}>
          <span>Quantidade atual</span>
          <strong>{formatarNumero(produto.quantidade)} <small>{produto.unidade}</small></strong>
        </div>
        <div className="cartao indicador">
          <span>Estoque mínimo</span>
          <strong>{formatarNumero(produto.estoqueMinimo)} <small>{produto.unidade}</small></strong>
        </div>
        <div className="cartao indicador">
          <span>Situação</span>
          <div className="indicador-badge"><SituacaoBadge baixo={produto.estoqueBaixo} /></div>
        </div>
      </div>

      <dl className="cartao detalhes">
        <div><dt>Código</dt><dd>{produto.codigo}</dd></div>
        <div><dt>Unidade de medida</dt><dd>{produto.unidade}</dd></div>
        <div>
          <dt>Fabricante / fornecedor</dt>
          <dd>
            {!produto.fornecedorNome ? <span className="texto-fraco">Não informado</span>
              : admin ? <a href={`#/fornecedores/${produto.fornecedorId}`}>{produto.fornecedorNome}</a>
                : produto.fornecedorNome}
          </dd>
        </div>
        <div className="detalhes-largo">
          <dt>Descrição</dt>
          <dd>{produto.descricao || <span className="texto-fraco">Sem descrição</span>}</dd>
        </div>
      </dl>

      <div className="secao-titulo">
        <h2>Movimentações recentes</h2>
        {movimentacoes.length > 0 && (
          <a href={`#/historico?produto=${produto.id}`}>Ver histórico completo →</a>
        )}
      </div>
      <div className="cartao tabela-wrap">
        {movimentacoes.length === 0 ? (
          <div className="vazio">Nenhuma movimentação registrada para este produto.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Data</th><th>Tipo</th><th className="num">Quantidade</th></tr>
            </thead>
            <tbody>
              {movimentacoes.slice(0, 5).map((m) => (
                <tr key={m.id}>
                  <td className="nowrap">{formatarData(m.data)}</td>
                  <td><TipoBadge tipo={m.tipo} /></td>
                  <td className="num"><QuantidadeMovimentada tipo={m.tipo} quantidade={m.quantidade} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
