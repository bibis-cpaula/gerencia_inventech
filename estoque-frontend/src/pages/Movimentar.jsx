import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import Indicador from '../components/Indicador'
import TabelaMovimentacoes from '../components/TabelaMovimentacoes'
import { useSessao } from '../sessao'
import { arredondar, formatarNumero } from '../util'

/** Tela 4 — Movimentação de Estoque: registrar entradas e saídas e acompanhar as mais recentes. */
export default function Movimentar({ produtoInicial }) {
  const usuario = useSessao()?.usuario
  const [produtos, setProdutos] = useState([])
  const [resumo, setResumo] = useState(null)
  const [recentes, setRecentes] = useState(null)
  const [formularioAberto, setFormularioAberto] = useState(produtoInicial !== undefined)
  const [busca, setBusca] = useState('')
  const [produtoId, setProdutoId] = useState(produtoInicial ?? '')
  const [tipo, setTipo] = useState('ENTRADA')
  const [quantidade, setQuantidade] = useState('')
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState(null)
  const [sucesso, setSucesso] = useState(null)
  const [enviando, setEnviando] = useState(false)

  function carregarPainel() {
    api.resumoMovimentacoes().then(setResumo).catch(() => {})
    api.listarMovimentacoes({ limite: 10 }).then(setRecentes).catch(() => setRecentes([]))
  }

  useEffect(() => {
    api.listarProdutos().then(setProdutos).catch((e) => setErro(e.message))
    carregarPainel()
  }, [])

  const produto = produtos.find((p) => p.id === Number(produtoId))
  const termo = busca.trim().toLowerCase()
  const encontrados = termo
    ? produtos.filter((p) => [p.codigo, p.nome, p.descricao].some((t) => t?.toLowerCase().includes(termo)))
    : produtos
  // O produto escolhido continua na lista mesmo que não combine com a busca
  const opcoes = produto && !encontrados.includes(produto) ? [produto, ...encontrados] : encontrados

  const qtd = arredondar(quantidade)
  const qtdValida = quantidade !== '' && qtd > 0
  const saldoDepois = produto && qtdValida
    ? arredondar(tipo === 'ENTRADA' ? produto.quantidade + qtd : produto.quantidade - qtd)
    : null
  const saidaMaiorQueEstoque = saldoDepois !== null && saldoDepois < 0

  function limparMensagens() {
    setErro(null)
    setSucesso(null)
  }

  function fecharFormulario() {
    setFormularioAberto(false)
    limparMensagens()
  }

  async function registrar(e) {
    e.preventDefault()
    limparMensagens()
    if (!produto) return setErro('Selecione um produto.')
    if (!qtdValida) return setErro('Informe uma quantidade maior que zero.')
    if (saidaMaiorQueEstoque) {
      return setErro(`Estoque insuficiente: há apenas ${formatarNumero(produto.quantidade)} ${produto.unidade} disponíveis.`)
    }

    setEnviando(true)
    try {
      await api.registrarMovimentacao(produto.id, tipo, qtd, observacao.trim() || undefined)
      const atualizado = await api.buscarProduto(produto.id)
      setProdutos((lista) => lista.map((p) => (p.id === atualizado.id ? atualizado : p)))
      setSucesso(
        `${tipo === 'ENTRADA' ? 'Entrada' : 'Saída'} de ${formatarNumero(qtd)} ${produto.unidade} registrada. ` +
        `Estoque atual: ${formatarNumero(atualizado.quantidade)} ${atualizado.unidade}.` +
        (atualizado.estoqueBaixo ? ' Atenção: o produto está com estoque baixo.' : ''),
      )
      setQuantidade('')
      setObservacao('')
      carregarPainel()
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <div className="titulo-pagina">
        <div>
          <h1>Movimentação de Estoque</h1>
          <p className="subtitulo">Registre e acompanhe as entradas e saídas de materiais</p>
        </div>
        {!formularioAberto && (
          <button className="botao botao-primario" onClick={() => setFormularioAberto(true)}>+ Nova Movimentação</button>
        )}
      </div>

      {!formularioAberto && <Aviso tipo="erro" texto={erro} />}

      {formularioAberto && (
        <form className="cartao formulario formulario-secao" onSubmit={registrar}>
          <h2>Nova movimentação</h2>
          <Aviso tipo="sucesso" texto={sucesso} />
          <Aviso tipo="erro" texto={erro} />

          <fieldset className="seletor-tipo">
            <legend>Tipo *</legend>
            {['ENTRADA', 'SAIDA'].map((t) => (
              <label key={t} className={`opcao-tipo opcao-${t.toLowerCase()} ${tipo === t ? 'marcada' : ''}`}>
                <input type="radio" name="tipo" value={t} checked={tipo === t}
                  onChange={() => { setTipo(t); limparMensagens() }} />
                {t === 'ENTRADA' ? '↑ Entrada' : '↓ Saída'}
              </label>
            ))}
          </fieldset>

          <div className="linha-campos">
            <label>
              Buscar produto
              <input type="search" placeholder="Código ou descrição" value={busca}
                onChange={(e) => setBusca(e.target.value)} />
            </label>
            <label>
              Produto *
              <select required value={produtoId}
                onChange={(e) => { setProdutoId(e.target.value); limparMensagens() }}>
                <option value="">{opcoes.length ? 'Selecione um produto...' : 'Nenhum produto encontrado'}</option>
                {opcoes.map((p) => (
                  <option key={p.id} value={p.id}>{p.codigo} — {p.nome}</option>
                ))}
              </select>
            </label>
          </div>

          {produto && (
            <div className={`estoque-atual ${produto.estoqueBaixo ? 'estoque-atual-alerta' : ''}`}>
              <span className="produto-escolhido"><span className="codigo">{produto.codigo}</span> {produto.nome}</span>
              <span>Quantidade atual</span>
              <strong>{formatarNumero(produto.quantidade)} {produto.unidade}</strong>
              <span className="texto-fraco">mínimo {formatarNumero(produto.estoqueMinimo)}</span>
            </div>
          )}

          <label>
            Quantidade * {produto && <span className="ajuda">em {produto.unidade}</span>}
            <input type="number" min="0.01" step="0.01" inputMode="decimal" required value={quantidade}
              onChange={(e) => { setQuantidade(e.target.value); limparMensagens() }} placeholder="0" />
          </label>

          {saldoDepois !== null && (
            <p className={`previa ${saidaMaiorQueEstoque ? 'texto-perigo' : ''}`}>
              {saidaMaiorQueEstoque
                ? `A saída é maior que o estoque disponível (${formatarNumero(produto.quantidade)} ${produto.unidade}).`
                : `Após registrar: ${formatarNumero(saldoDepois)} ${produto.unidade}`}
            </p>
          )}

          <div className="linha-campos">
            <label>
              Data e horário
              <input value="Registrados automaticamente" disabled />
            </label>
            <label>
              Responsável
              <input value={usuario?.nome ?? ''} disabled />
            </label>
          </div>

          <label>
            Observação
            <textarea rows={2} maxLength={500} value={observacao} onChange={(e) => setObservacao(e.target.value)}
              placeholder="Opcional: máquina, ordem de produção, nota fiscal..." />
          </label>

          <div className="rodape-formulario">
            <button type="button" className="botao" onClick={fecharFormulario}>Fechar</button>
            <button type="submit" className="botao botao-primario" disabled={enviando || saidaMaiorQueEstoque}>
              {enviando ? 'Registrando...' : 'Registrar movimentação'}
            </button>
          </div>
        </form>
      )}

      <div className="indicadores indicadores-4">
        <Indicador rotulo="Total de movimentações" valor={resumo?.total} />
        <Indicador rotulo="Total de entradas" valor={resumo?.entradas} />
        <Indicador rotulo="Total de saídas" valor={resumo?.saidas} />
        <Indicador rotulo="Movimentações hoje" valor={resumo?.hoje} />
      </div>

      <div className="secao-titulo">
        <h2>Movimentações recentes</h2>
        <a href="#/historico">Histórico completo e filtros →</a>
      </div>
      <div className="cartao tabela-wrap">
        {recentes === null && <div className="vazio">Carregando...</div>}
        {recentes?.length === 0 && <div className="vazio">Nenhuma movimentação registrada ainda.</div>}
        {recentes?.length > 0 && <TabelaMovimentacoes movimentacoes={recentes} />}
      </div>
    </>
  )
}
