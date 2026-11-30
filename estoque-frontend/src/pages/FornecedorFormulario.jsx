import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { navegar } from '../router'
import { formatarCnpj, validarCnpj } from '../util'

const ESTADOS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR',
  'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO']

const VAZIO = {
  nome: '', cnpj: '', contato: '', telefone: '', email: '', endereco: '', cidade: '', estado: '', observacoes: '',
  ativo: 'true',
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TELEFONE = /^[0-9()+\-\s]{8,20}$/

/** Cadastro (sem id) e edição (com id) de fornecedor usam a mesma tela. */
export default function FornecedorFormulario({ id }) {
  const editando = id !== undefined
  const [form, setForm] = useState(VAZIO)
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!editando) return
    api.buscarFornecedor(id)
      .then((f) => setForm({
        nome: f.nome, cnpj: f.cnpj ? formatarCnpj(f.cnpj) : '', contato: f.contato ?? '', telefone: f.telefone ?? '',
        email: f.email ?? '', endereco: f.endereco ?? '', cidade: f.cidade ?? '', estado: f.estado ?? '',
        observacoes: f.observacoes ?? '', ativo: String(f.ativo),
      }))
      .catch((e) => setErro(e.message))
  }, [id, editando])

  const alterar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  /** Mesmas regras do backend, para avisar antes de enviar. */
  function validar() {
    if (!form.nome.trim()) return 'Informe o nome ou a razão social.'
    if (form.cnpj.trim() && !validarCnpj(form.cnpj)) return 'CNPJ inválido: confira os números digitados.'
    if (form.email.trim() && !EMAIL.test(form.email.trim())) return 'E-mail inválido.'
    if (form.telefone.trim() && !TELEFONE.test(form.telefone.trim())) return 'Telefone inválido.'
    return null
  }

  async function salvar(e) {
    e.preventDefault()
    const problema = validar()
    if (problema) return setErro(problema)
    setErro(null)
    setSalvando(true)
    const dados = { ...form, ativo: form.ativo === 'true' }
    try {
      const salvo = editando ? await api.editarFornecedor(id, dados) : await api.cadastrarFornecedor(dados)
      navegar(`/fornecedores/${salvo.id}`)
    } catch (e) {
      setErro(e.message)
      setSalvando(false)
    }
  }

  const voltarPara = editando ? `#/fornecedores/${id}` : '#/fornecedores'

  return (
    <>
      <a href={voltarPara} className="voltar">← Voltar</a>
      <div className="titulo-pagina">
        <h1>{editando ? 'Editar fornecedor' : 'Novo fornecedor'}</h1>
      </div>

      <form className="cartao formulario" onSubmit={salvar} noValidate>
        <Aviso tipo="erro" texto={erro} />

        <label>
          Nome ou razão social *
          <input required maxLength={150} value={form.nome} onChange={alterar('nome')}
            placeholder="Ex.: Sandvik Coromant do Brasil" autoFocus={!editando} />
        </label>

        <div className="linha-campos">
          <label>
            CNPJ
            <input maxLength={18} value={form.cnpj} onChange={alterar('cnpj')}
              onBlur={() => validarCnpj(form.cnpj) && setForm((f) => ({ ...f, cnpj: formatarCnpj(f.cnpj) }))}
              placeholder="00.000.000/0000-00" />
          </label>
          <label>
            Situação *
            <select value={form.ativo} onChange={alterar('ativo')}>
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </select>
          </label>
        </div>

        <div className="linha-campos">
          <label>
            Contato responsável
            <input maxLength={150} value={form.contato} onChange={alterar('contato')} placeholder="Nome da pessoa" />
          </label>
          <label>
            Telefone
            <input type="tel" maxLength={20} value={form.telefone} onChange={alterar('telefone')}
              placeholder="(48) 99999-0000" />
          </label>
        </div>

        <label>
          E-mail
          <input type="email" maxLength={150} value={form.email} onChange={alterar('email')}
            placeholder="contato@fornecedor.com.br" />
        </label>

        <label>
          Endereço
          <input maxLength={255} value={form.endereco} onChange={alterar('endereco')} placeholder="Rua, número, bairro" />
        </label>

        <div className="linha-campos">
          <label>
            Cidade
            <input maxLength={100} value={form.cidade} onChange={alterar('cidade')} />
          </label>
          <label>
            Estado
            <select value={form.estado} onChange={alterar('estado')}>
              <option value="">Selecione...</option>
              {ESTADOS.map((uf) => <option key={uf}>{uf}</option>)}
            </select>
          </label>
        </div>

        <label>
          Observações
          <textarea rows={3} maxLength={2000} value={form.observacoes} onChange={alterar('observacoes')} />
        </label>

        <div className="rodape-formulario">
          <a href={voltarPara} className="botao">Cancelar</a>
          <button type="submit" className="botao botao-primario" disabled={salvando}>
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar fornecedor'}
          </button>
        </div>
      </form>
    </>
  )
}
