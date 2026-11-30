import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import TabelaMovimentacoes from '../components/TabelaMovimentacoes'
import { baixarCSV, formatarDia, formatarHora, hojeISO } from '../util'

const SEM_FILTROS = { tipo: '', usuarioId: '', inicio: '', fim: '', ordem: 'desc' }

/**
 * Tela 5 — Histórico e auditoria: todas as movimentações, com filtros.
 * Os registros não são editados nem apagados; correções são feitas por estorno (nos detalhes).
 */
export default function Historico({ produtoInicial }) {
  const [produtos, setProdutos] = useState([])
  const [responsaveis, setResponsaveis] = useState([])
  const [movimentacoes, setMovimentacoes] = useState([])
  const [produtoId, setProdutoId] = useState(produtoInicial ?? '')
  const [filtros, setFiltros] = useState(SEM_FILTROS)
  const [busca, setBusca] = useState('')
  const [buscaAplicada, setBuscaAplicada] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    api.listarProdutos().then(setProdutos).catch(() => {})
    api.listarResponsaveis().then(setResponsaveis).catch(() => {})
  }, [])

  // Busca no servidor 300 ms depois que o usuário para de digitar
  useEffect(() => {
    const t = setTimeout(() => setBuscaAplicada(busca), 300)
    return () => clearTimeout(t)
  }, [busca])

  useEffect(() => {
    setCarregando(true)
    api.listarMovimentacoes({ ...filtros, produtoId, busca: buscaAplicada })
      .then((lista) => { setMovimentacoes(lista); setErro(null) })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [filtros, produtoId, buscaAplicada])

  const alterar = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value }))
  const temFiltro = busca || produtoId || filtros.tipo || filtros.usuarioId || filtros.inicio || filtros.fim

  function limparFiltros() {
    setFiltros(SEM_FILTROS)
    setProdutoId('')
    setBusca('')
  }

  // RF10 — relatório do histórico (com os filtros aplicados)
  function exportar() {
    baixarCSV(
      `historico-${hojeISO()}.csv`,
      ['Nº', 'Data', 'Horário', 'Código', 'Produto', 'Fabricante', 'Tipo', 'Quantidade', 'Unidade',
        'Responsável', 'Observação', 'Estorno da nº'],
      movimentacoes.map((m) => [m.id, formatarDia(m.data), formatarHora(m.data), m.produtoCodigo, m.produtoNome,
        m.fabricante, m.tipo === 'ENTRADA' ? 'Entrada' : 'Saída', m.quantidade, m.unidade, m.responsavel,
        m.observacao, m.estornoDeId]),
    )
  }

  return (
    <>
      <div className="titulo-pagina">
        <div>
          <h1>Histórico</h1>
          <p className="subtitulo">Todas as entradas e saídas registradas. Correções são feitas por estorno, nos detalhes.</p>
        </div>
      </div>

      <div className="barra-ferramentas">
        <input type="search" className="campo-busca" placeholder="Buscar por código ou descrição..."
          aria-label="Buscar movimentações" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select aria-label="Filtrar por produto" value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>
          <option value="">Todos os produtos</option>
          {produtos.map((p) => <option key={p.id} value={p.id}>{p.codigo} — {p.nome}</option>)}
        </select>
        <select aria-label="Filtrar por tipo" value={filtros.tipo} onChange={alterar('tipo')}>
          <option value="">Entradas e saídas</option>
          <option value="ENTRADA">Somente entradas</option>
          <option value="SAIDA">Somente saídas</option>
        </select>
        <select aria-label="Filtrar por responsável" value={filtros.usuarioId} onChange={alterar('usuarioId')}>
          <option value="">Todos os responsáveis</option>
          {responsaveis.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
        </select>
      </div>
      <div className="barra-ferramentas">
        <label className="filtro-data">
          De
          <input type="date" value={filtros.inicio} max={filtros.fim || undefined} onChange={alterar('inicio')} />
        </label>
        <label className="filtro-data">
          Até
          <input type="date" value={filtros.fim} min={filtros.inicio || undefined} onChange={alterar('fim')} />
        </label>
        <select aria-label="Ordenar por data" value={filtros.ordem} onChange={alterar('ordem')}>
          <option value="desc">Mais recentes primeiro</option>
          <option value="asc">Mais antigas primeiro</option>
        </select>
        {temFiltro && <button className="botao" onClick={limparFiltros}>Limpar filtros</button>}
        <span className="espacador" />
        <button className="botao" onClick={exportar} disabled={movimentacoes.length === 0}>Exportar CSV</button>
      </div>

      <Aviso tipo="erro" texto={erro} />

      <div className="cartao tabela-wrap">
        {movimentacoes.length > 0 && <TabelaMovimentacoes movimentacoes={movimentacoes} />}
        {carregando && <div className="vazio">Carregando...</div>}
        {!carregando && !erro && movimentacoes.length === 0 && (
          <div className="vazio">Nenhuma movimentação encontrada.</div>
        )}
      </div>
      {!carregando && movimentacoes.length > 0 && (
        <p className="rodape-tabela">{movimentacoes.length} movimentações</p>
      )}
    </>
  )
}
