import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { AtivoBadge, SituacaoBadge } from '../components/Badges'
import { formatarCnpj, formatarDia, formatarNumero } from '../util'

const naoInformado = <span className="texto-fraco">Não informado</span>

/** Detalhes de um fornecedor e as pastilhas ligadas a ele. */
export default function FornecedorDetalhes({ id }) {
  const [fornecedor, setFornecedor] = useState(null)
  const [produtos, setProdutos] = useState([])
  const [erro, setErro] = useState(null)
  const [sucesso, setSucesso] = useState(null)

  useEffect(() => {
    api.buscarFornecedor(id).then(setFornecedor).catch((e) => setErro(e.message))
    api.listarProdutos()
      .then((lista) => setProdutos(lista.filter((p) => p.fornecedorId === id)))
      .catch(() => {})
  }, [id])

  async function alternarSituacao() {
    const f = fornecedor
    if (!confirm(`${f.ativo ? 'Desativar' : 'Ativar'} o fornecedor ${f.nome}?`)) return
    setErro(null)
    try {
      setFornecedor(await api.alterarSituacaoFornecedor(f, !f.ativo))
      setSucesso(f.ativo
        ? 'Fornecedor desativado. Ele continua nos produtos e no histórico, mas não pode ser escolhido em novos cadastros.'
        : 'Fornecedor ativado.')
    } catch (e) {
      setErro(e.message)
    }
  }

  if (!fornecedor) {
    return (
      <>
        <a href="#/fornecedores" className="voltar">← Fornecedores</a>
        {erro ? <Aviso tipo="erro" texto={erro} /> : <div className="vazio">Carregando...</div>}
      </>
    )
  }

  const f = fornecedor
  const local = [f.cidade, f.estado].filter(Boolean).join(' / ')

  return (
    <>
      <a href="#/fornecedores" className="voltar">← Fornecedores</a>

      <div className="titulo-pagina">
        <div>
          <AtivoBadge ativo={f.ativo} />
          <h1 className="titulo-com-badge">{f.nome}</h1>
        </div>
        <div className="grupo-botoes">
          <a href={`#/fornecedores/${f.id}/editar`} className="botao">Editar fornecedor</a>
          <button className={`botao ${f.ativo ? 'botao-perigo' : 'botao-primario'}`} onClick={alternarSituacao}>
            {f.ativo ? 'Desativar fornecedor' : 'Ativar fornecedor'}
          </button>
        </div>
      </div>

      <Aviso tipo="sucesso" texto={sucesso} />
      <Aviso tipo="erro" texto={erro} />

      <dl className="cartao detalhes">
        <div><dt>CNPJ</dt><dd>{f.cnpj ? formatarCnpj(f.cnpj) : naoInformado}</dd></div>
        <div><dt>Contato responsável</dt><dd>{f.contato ?? naoInformado}</dd></div>
        <div><dt>Telefone</dt><dd>{f.telefone ?? naoInformado}</dd></div>
        <div><dt>E-mail</dt><dd>{f.email ? <a href={`mailto:${f.email}`}>{f.email}</a> : naoInformado}</dd></div>
        <div><dt>Endereço</dt><dd>{f.endereco ?? naoInformado}</dd></div>
        <div><dt>Cidade / Estado</dt><dd>{local || naoInformado}</dd></div>
        <div><dt>Cadastrado em</dt><dd>{f.criadoEm ? formatarDia(f.criadoEm) : naoInformado}</dd></div>
        <div className="detalhes-largo">
          <dt>Observações</dt>
          <dd>{f.observacoes || <span className="texto-fraco">Sem observações</span>}</dd>
        </div>
      </dl>

      <div className="secao-titulo">
        <h2>Pastilhas deste fornecedor</h2>
      </div>
      <div className="cartao tabela-wrap">
        {produtos.length === 0 ? (
          <div className="vazio">Nenhum produto ligado a este fornecedor.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Código</th><th>Nome</th><th className="num">Quantidade</th><th>Situação</th></tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id}>
                  <td><a href={`#/produtos/${p.id}`} className="codigo">{p.codigo}</a></td>
                  <td>{p.nome}</td>
                  <td className="num">{formatarNumero(p.quantidade)}<small className="unidade">{p.unidade}</small></td>
                  <td><SituacaoBadge baixo={p.estoqueBaixo} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
