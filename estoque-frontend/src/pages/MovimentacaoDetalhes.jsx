import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { QuantidadeMovimentada, TipoBadge } from '../components/Badges'
import { navegar } from '../router'
import { ehAdministrador, useSessao } from '../sessao'
import { formatarDia, formatarHora, formatarNumero } from '../util'

/** Detalhes de uma movimentação e o estorno (correção controlada, só administrador). */
export default function MovimentacaoDetalhes({ id }) {
  const admin = ehAdministrador(useSessao()?.usuario)
  const [mov, setMov] = useState(null)
  const [erro, setErro] = useState(null)
  const [estornando, setEstornando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    api.buscarMovimentacao(id).then(setMov).catch((e) => setErro(e.message))
  }, [id])

  async function estornar(e) {
    e.preventDefault()
    setErro(null)
    setEnviando(true)
    try {
      const estorno = await api.estornarMovimentacao(id, motivo)
      navegar(`/historico/${estorno.id}`)
    } catch (e) {
      setErro(e.message)
      setEnviando(false)
    }
  }

  if (!mov) {
    return (
      <>
        <a href="#/historico" className="voltar">← Histórico</a>
        {erro ? <Aviso tipo="erro" texto={erro} /> : <div className="vazio">Carregando...</div>}
      </>
    )
  }

  const quantidade = `${formatarNumero(mov.quantidade)} ${mov.unidade}`
  const podeEstornar = admin && !mov.estornoDeId && !mov.estornadaPorId

  return (
    <>
      <a href="#/historico" className="voltar">← Histórico</a>

      <div className="titulo-pagina">
        <div>
          <span className="codigo">Movimentação nº {mov.id}</span>
          <h1>{mov.tipo === 'ENTRADA' ? 'Entrada' : 'Saída'} de {quantidade}</h1>
        </div>
        {podeEstornar && !estornando && (
          <button className="botao botao-perigo" onClick={() => setEstornando(true)}>Estornar movimentação</button>
        )}
      </div>

      <Aviso tipo="erro" texto={erro} />
      {mov.estornadaPorId && (
        <div className="aviso aviso-info">
          Esta movimentação foi estornada pela <a href={`#/historico/${mov.estornadaPorId}`}>movimentação nº {mov.estornadaPorId}</a>.
          O registro original continua guardado, sem alterações.
        </div>
      )}
      {mov.estornoDeId && (
        <div className="aviso aviso-info">
          Este registro é o estorno da <a href={`#/historico/${mov.estornoDeId}`}>movimentação nº {mov.estornoDeId}</a>.
        </div>
      )}

      {estornando && (
        <form className="cartao formulario formulario-secao" onSubmit={estornar}>
          <h2>Estornar a movimentação nº {mov.id}</h2>
          <p className="texto-fraco">
            O estorno não apaga nem altera este registro: ele registra uma {mov.tipo === 'ENTRADA' ? 'saída' : 'entrada'} de{' '}
            {quantidade}, ligada a esta movimentação, e ajusta o estoque.
          </p>
          <label>
            Motivo do estorno *
            <textarea required rows={3} maxLength={500} value={motivo} onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ex.: quantidade digitada errada" />
          </label>
          <div className="rodape-formulario">
            <button type="button" className="botao" onClick={() => setEstornando(false)}>Cancelar</button>
            <button type="submit" className="botao botao-primario" disabled={enviando}>
              {enviando ? 'Estornando...' : 'Confirmar estorno'}
            </button>
          </div>
        </form>
      )}

      <dl className="cartao detalhes">
        <div>
          <dt>Produto</dt>
          <dd><a href={`#/produtos/${mov.produtoId}`} className="codigo">{mov.produtoCodigo}</a>
            <span className="nome-produto">{mov.produtoNome}</span></dd>
        </div>
        <div><dt>Fabricante</dt><dd>{mov.fabricante ?? <span className="texto-fraco">Não informado</span>}</dd></div>
        <div><dt>Tipo</dt><dd><TipoBadge tipo={mov.tipo} /></dd></div>
        <div>
          <dt>Quantidade</dt>
          <dd><QuantidadeMovimentada tipo={mov.tipo} quantidade={mov.quantidade} /><small className="unidade">{mov.unidade}</small></dd>
        </div>
        <div><dt>Data</dt><dd>{formatarDia(mov.data)}</dd></div>
        <div><dt>Horário</dt><dd>{formatarHora(mov.data)}</dd></div>
        <div><dt>Responsável</dt><dd>{mov.responsavel ?? <span className="texto-fraco">Não registrado</span>}</dd></div>
        <div><dt>Identificador</dt><dd>#{mov.id}</dd></div>
        <div className="detalhes-largo">
          <dt>Observação</dt>
          <dd>{mov.observacao || <span className="texto-fraco">Sem observação</span>}</dd>
        </div>
      </dl>
    </>
  )
}
