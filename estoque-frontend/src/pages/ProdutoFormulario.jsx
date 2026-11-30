import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { navegar } from '../router'
import { formatarNumero } from '../util'

const UNIDADES = ['UN', 'PC', 'CX', 'KG', 'M', 'L']

const VAZIO = {
  codigo: '', nome: '', descricao: '', unidade: 'UN', quantidadeInicial: '0', estoqueMinimo: '0', fornecedorId: '',
}

/** Cadastro (sem id) e edição (com id) usam a mesma tela. */
export default function ProdutoFormulario({ id }) {
  const editando = id !== undefined
  const [form, setForm] = useState(VAZIO)
  const [original, setOriginal] = useState(null)
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [fornecedores, setFornecedores] = useState([])

  // Fabricante/fornecedor: os mesmos registros da tela de Fornecedores
  useEffect(() => {
    api.listarFornecedores().then(setFornecedores).catch(() => {})
  }, [])

  useEffect(() => {
    if (!editando) return
    api.buscarProduto(id)
      .then((p) => {
        setOriginal(p)
        setForm({
          codigo: p.codigo, nome: p.nome, descricao: p.descricao ?? '', unidade: p.unidade,
          quantidadeInicial: String(p.quantidade), estoqueMinimo: String(p.estoqueMinimo),
          fornecedorId: p.fornecedorId ? String(p.fornecedorId) : '',
        })
      })
      .catch((e) => setErro(e.message))
  }, [id, editando])

  const alterar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  async function salvar(e) {
    e.preventDefault()
    const dados = {
      ...form,
      quantidadeInicial: Number(form.quantidadeInicial),
      estoqueMinimo: Number(form.estoqueMinimo),
      fornecedorId: form.fornecedorId ? Number(form.fornecedorId) : null,
    }
    // Validação básica antes de enviar (o backend valida de novo)
    if (dados.quantidadeInicial < 0 || dados.estoqueMinimo < 0) {
      setErro('As quantidades não podem ser negativas.')
      return
    }
    setSalvando(true)
    try {
      const salvo = editando ? await api.editarProduto(id, dados) : await api.cadastrarProduto(dados)
      navegar(`/produtos/${salvo.id}`)
    } catch (e) {
      setErro(e.message)
      setSalvando(false)
    }
  }

  const voltarPara = editando ? `#/produtos/${id}` : '#/produtos'
  const unidades = UNIDADES.includes(form.unidade) ? UNIDADES : [...UNIDADES, form.unidade]
  // Só fornecedores ativos podem ser escolhidos; o que já está no produto continua na lista
  const opcoesFornecedor = fornecedores.filter((f) => f.ativo || String(f.id) === form.fornecedorId)

  return (
    <>
      <a href={voltarPara} className="voltar">← Voltar</a>
      <div className="titulo-pagina">
        <h1>{editando ? 'Editar produto' : 'Novo produto'}</h1>
      </div>

      <form className="cartao formulario" onSubmit={salvar}>
        <Aviso tipo="erro" texto={erro} />

        <div className="linha-campos">
          <label>
            Código *
            <input required maxLength={50} value={form.codigo} onChange={alterar('codigo')}
              placeholder="Ex.: CNMG-120408" autoFocus={!editando} />
          </label>
          <label>
            Unidade de medida *
            <select value={form.unidade} onChange={alterar('unidade')}>
              {unidades.map((u) => <option key={u}>{u}</option>)}
            </select>
          </label>
        </div>

        <label>
          Nome *
          <input required maxLength={150} value={form.nome} onChange={alterar('nome')}
            placeholder="Ex.: Pastilha de corte" />
        </label>

        <label>
          Descrição
          <textarea rows={3} maxLength={2000} value={form.descricao} onChange={alterar('descricao')} />
        </label>

        <label>
          Fabricante / fornecedor
          <select value={form.fornecedorId} onChange={alterar('fornecedorId')}>
            <option value="">Não informado</option>
            {opcoesFornecedor.map((f) => (
              <option key={f.id} value={f.id}>{f.nome}{f.ativo ? '' : ' (inativo)'}</option>
            ))}
          </select>
          <small className="ajuda">
            Fornecedores cadastrados na tela de Fornecedores. <a href="#/fornecedores/novo">Cadastrar novo</a>
          </small>
        </label>

        <div className="linha-campos">
          {editando ? (
            <label>
              Quantidade atual
              <input value={original ? `${formatarNumero(original.quantidade)} ${original.unidade}` : ''} disabled />
              <small className="ajuda">A quantidade muda apenas por entradas e saídas.</small>
            </label>
          ) : (
            <label>
              Quantidade inicial
              <input type="number" min="0" step="0.01" inputMode="decimal" required
                value={form.quantidadeInicial} onChange={alterar('quantidadeInicial')} />
            </label>
          )}
          <label>
            Estoque mínimo *
            <input type="number" min="0" step="0.01" inputMode="decimal" required
              value={form.estoqueMinimo} onChange={alterar('estoqueMinimo')} />
            <small className="ajuda">Ao atingir esse valor, o produto aparece como “Estoque baixo”.</small>
          </label>
        </div>

        <div className="rodape-formulario">
          <a href={voltarPara} className="botao">Cancelar</a>
          <button type="submit" className="botao botao-primario" disabled={salvando}>
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar produto'}
          </button>
        </div>
      </form>
    </>
  )
}
