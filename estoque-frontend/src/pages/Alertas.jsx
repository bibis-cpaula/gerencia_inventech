import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { NivelBadge } from '../components/Badges'
import Indicador from '../components/Indicador'
import { arredondar, formatarNumero } from '../util'

const vazio = <span className="texto-fraco">—</span>

/**
 * Tela 6 — Alertas de Estoque (RF07): produtos com estoque baixo, crítico ou zerado.
 * A lista vem do backend, calculada na hora com as quantidades do banco, então
 * acompanha as entradas e saídas sem nenhum dado guardado na tela.
 */
export default function Alertas() {
  const [dados, setDados] = useState(null)
  const [busca, setBusca] = useState('')
  const [fabricante, setFabricante] = useState('')
  const [nivel, setNivel] = useState('')
  const [ordem, setOrdem] = useState('quantidade')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [atualizadoEm, setAtualizadoEm] = useState(null)

  function carregar() {
    setCarregando(true)
    api.listarAlertas()
      .then((resposta) => {
        setDados(resposta)
        setErro(null)
        setAtualizadoEm(new Date())
      })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }

  useEffect(carregar, [])

  const produtos = dados?.produtos ?? []
  const contar = (n) => produtos.filter((p) => p.nivelEstoque === n).length
  const fabricantes = [...new Set(produtos.map((p) => p.fornecedorNome).filter(Boolean))].sort()
  const proporcao = dados ? Math.round(Number(dados.proporcaoCritica) * 100) : null

  const termo = busca.trim().toLowerCase()
  const visiveis = produtos
    .filter((p) => !termo || [p.codigo, p.nome, p.descricao].some((t) => t?.toLowerCase().includes(termo)))
    .filter((p) => !fabricante || (fabricante === '-' ? !p.fornecedorNome : p.fornecedorNome === fabricante))
    .filter((p) => !nivel || p.nivelEstoque === nivel)
    .sort(ordem === 'quantidade'
      ? (a, b) => a.quantidade - b.quantidade
      : (a, b) => (a.quantidade - a.estoqueMinimo) - (b.quantidade - b.estoqueMinimo))

  const temFiltro = busca || fabricante || nivel

  function limparFiltros() {
    setBusca('')
    setFabricante('')
    setNivel('')
  }

  return (
    <>
      <div className="titulo-pagina">
        <div>
          <h1>Alertas de Estoque</h1>
          <p className="subtitulo">Acompanhe os materiais que precisam de reposição</p>
        </div>
        <button className="botao" onClick={carregar} disabled={carregando}>
          {carregando ? 'Atualizando...' : '↻ Atualizar informações'}
        </button>
      </div>

      <div className="indicadores indicadores-4">
        <Indicador rotulo="Total de alertas" valor={dados && produtos.length} alerta={produtos.length > 0} />
        <Indicador rotulo="Estoque baixo" valor={dados && contar('BAIXO')} />
        <Indicador rotulo="Estoque crítico" valor={dados && contar('CRITICO')} alerta={contar('CRITICO') > 0} />
        <Indicador rotulo="Estoque zerado" valor={dados && contar('ZERADO')} alerta={contar('ZERADO') > 0} />
      </div>

      {dados && (
        <p className="regra-alerta">
          <strong>Como os alertas são calculados:</strong>{' '}
          <span className="badge badge-alerta-baixo">Estoque baixo</span> quantidade igual ou menor que o mínimo ·{' '}
          <span className="badge badge-critico">Estoque crítico</span> até {proporcao}% do mínimo ·{' '}
          <span className="badge badge-zerado">Estoque zerado</span> nenhuma unidade disponível
        </p>
      )}

      <div className="barra-ferramentas">
        <input type="search" className="campo-busca" placeholder="Buscar por código ou descrição..."
          aria-label="Buscar alertas" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select aria-label="Filtrar por fabricante" value={fabricante} onChange={(e) => setFabricante(e.target.value)}>
          <option value="">Todos os fabricantes</option>
          {fabricantes.map((f) => <option key={f} value={f}>{f}</option>)}
          <option value="-">Sem fabricante informado</option>
        </select>
        <select aria-label="Filtrar por situação" value={nivel} onChange={(e) => setNivel(e.target.value)}>
          <option value="">Todas as situações</option>
          <option value="BAIXO">Estoque baixo</option>
          <option value="CRITICO">Estoque crítico</option>
          <option value="ZERADO">Estoque zerado</option>
        </select>
        <select aria-label="Ordenar" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
          <option value="quantidade">Menor quantidade disponível</option>
          <option value="diferenca">Maior falta em relação ao mínimo</option>
        </select>
        {temFiltro && <button className="botao" onClick={limparFiltros}>Limpar filtros</button>}
      </div>

      <Aviso tipo="erro" texto={erro} />

      <div className="cartao tabela-wrap">
        {visiveis.length > 0 && (
          <table className="tabela-responsiva tabela-alertas">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição</th>
                <th>Fabricante</th>
                <th className="num">Quantidade atual</th>
                <th className="num">Estoque mínimo</th>
                <th className="num">Diferença</th>
                <th>Situação</th>
                <th className="acoes"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((p) => {
                const diferenca = arredondar(p.quantidade - p.estoqueMinimo)
                return (
                  <tr key={p.id}>
                    <td className="col-codigo"><a href={`#/produtos/${p.id}`} className="codigo">{p.codigo}</a></td>
                    <td className="col-descricao nome">{p.nome}</td>
                    <td className="col-fabricante" data-label="Fabricante">{p.fornecedorNome ?? vazio}</td>
                    <td className="num col-qtd" data-label="Atual">
                      <strong className={p.nivelEstoque === 'BAIXO' ? 'texto-alerta' : 'texto-perigo'}>
                        {formatarNumero(p.quantidade)}
                      </strong>
                      <small className="unidade">{p.unidade}</small>
                    </td>
                    <td className="num col-min texto-fraco" data-label="Mínimo">{formatarNumero(p.estoqueMinimo)}</td>
                    <td className="num col-diferenca" data-label="Diferença">
                      {diferenca === 0 ? '0' : `−${formatarNumero(-diferenca)}`}
                    </td>
                    <td className="col-situacao"><NivelBadge nivel={p.nivelEstoque} /></td>
                    <td className="acoes">
                      <a href={`#/produtos/${p.id}`} className="botao botao-pequeno">Ver produto</a>
                      <a href={`#/movimentar?produto=${p.id}`} className="botao botao-pequeno botao-primario">Registrar entrada</a>
                      <a href={`#/historico?produto=${p.id}`} className="botao botao-pequeno">Ver histórico</a>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {carregando && !dados && <div className="vazio">Carregando...</div>}
        {dados && !erro && visiveis.length === 0 && (
          <div className="vazio">
            {produtos.length === 0
              ? 'Nenhum alerta: todos os produtos estão acima do estoque mínimo.'
              : 'Nenhum alerta encontrado com esses filtros.'}
          </div>
        )}
      </div>
      {atualizadoEm && (
        <p className="rodape-tabela">
          {visiveis.length} {visiveis.length === 1 ? 'alerta' : 'alertas'} · atualizado às{' '}
          {atualizadoEm.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
    </>
  )
}
