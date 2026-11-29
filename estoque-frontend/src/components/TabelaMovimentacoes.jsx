import { formatarDia, formatarHora } from '../util'
import { QuantidadeMovimentada, TipoBadge } from './Badges'

const vazio = <span className="texto-fraco">—</span>

/**
 * Tabela de movimentações: na tela de Movimentação (as mais recentes) e no Histórico (todas).
 * Estornos ficam marcados, e cada linha leva aos detalhes do registro.
 */
export default function TabelaMovimentacoes({ movimentacoes }) {
  return (
    <table className="tabela-responsiva tabela-compacta tabela-movimentacoes">
      <thead>
        <tr>
          <th>Nº</th>
          <th>Data</th>
          <th>Horário</th>
          <th>Código</th>
          <th>Descrição</th>
          <th>Fabricante</th>
          <th>Tipo</th>
          <th className="num">Quantidade</th>
          <th>Responsável</th>
          <th className="acoes"><span className="sr-only">Ações</span></th>
        </tr>
      </thead>
      <tbody>
        {movimentacoes.map((m) => (
          <tr key={m.id}>
            <td className="col-id texto-fraco">#{m.id}</td>
            <td className="nowrap col-data">{formatarDia(m.data)}</td>
            <td className="col-hora">{formatarHora(m.data)}</td>
            <td className="col-codigo"><a href={`#/produtos/${m.produtoId}`} className="codigo">{m.produtoCodigo}</a></td>
            <td className="col-descricao">{m.produtoNome}</td>
            <td className="col-fabricante" data-label="Fabricante">{m.fabricante ?? vazio}</td>
            <td className="col-tipo">
              <TipoBadge tipo={m.tipo} />
              {m.estornoDeId && <span className="marca-estorno">estorno da nº {m.estornoDeId}</span>}
              {m.estornadaPorId && <span className="marca-estorno">estornada</span>}
            </td>
            <td className="num col-qtd">
              <QuantidadeMovimentada tipo={m.tipo} quantidade={m.quantidade} />
              <small className="unidade">{m.unidade}</small>
            </td>
            <td className="col-responsavel" data-label="Responsável">{m.responsavel ?? vazio}</td>
            <td className="acoes">
              <a href={`#/historico/${m.id}`} className="botao botao-pequeno">Detalhes</a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
