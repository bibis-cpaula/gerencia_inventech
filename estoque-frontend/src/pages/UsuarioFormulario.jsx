import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { navegar } from '../router'
import { atualizarSessaoSeForEu } from './Usuarios'

const VAZIO = { nome: '', email: '', senha: '', confirmacao: '', perfil: 'OPERADOR', ativo: 'true' }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Cadastro (sem id) e edição (com id) de usuário. A senha só é pedida no cadastro. */
export default function UsuarioFormulario({ id }) {
  const editando = id !== undefined
  const [form, setForm] = useState(VAZIO)
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!editando) return
    api.buscarUsuario(id)
      .then((u) => setForm({ ...VAZIO, nome: u.nome, email: u.email, perfil: u.perfil, ativo: String(u.ativo) }))
      .catch((e) => setErro(e.message))
  }, [id, editando])

  const alterar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  function validar() {
    if (!form.nome.trim()) return 'Informe o nome completo.'
    if (!EMAIL.test(form.email.trim())) return 'Informe um e-mail válido.'
    if (!editando) {
      if (form.senha.length < 8) return 'A senha inicial deve ter pelo menos 8 caracteres.'
      if (form.senha !== form.confirmacao) return 'A confirmação não é igual à senha.'
    }
    return null
  }

  async function salvar(e) {
    e.preventDefault()
    const problema = validar()
    if (problema) return setErro(problema)
    setErro(null)
    setSalvando(true)
    const dados = { nome: form.nome, email: form.email, perfil: form.perfil, ativo: form.ativo === 'true' }
    try {
      const salvo = editando
        ? await api.editarUsuario(id, dados)
        : await api.cadastrarUsuario({ ...dados, senha: form.senha })
      if (editando) await atualizarSessaoSeForEu(id)
      navegar(`/usuarios/${salvo.id}`)
    } catch (e) {
      setErro(e.message)
      setSalvando(false)
    }
  }

  const voltarPara = editando ? `#/usuarios/${id}` : '#/usuarios'

  return (
    <>
      <a href={voltarPara} className="voltar">← Voltar</a>
      <div className="titulo-pagina">
        <h1>{editando ? 'Editar usuário' : 'Novo usuário'}</h1>
      </div>

      <form className="cartao formulario" onSubmit={salvar} noValidate>
        <Aviso tipo="erro" texto={erro} />

        <label>
          Nome completo *
          <input required maxLength={150} value={form.nome} onChange={alterar('nome')} autoFocus={!editando} />
        </label>

        <label>
          E-mail *
          <input type="email" required maxLength={150} autoComplete="off" value={form.email}
            onChange={alterar('email')} placeholder="nome@ddametalurgica.com.br" />
          <small className="ajuda">É o e-mail usado para entrar no sistema.</small>
        </label>

        {!editando && (
          <div className="linha-campos">
            <label>
              Senha inicial *
              <input type="password" required minLength={8} maxLength={72} autoComplete="new-password"
                value={form.senha} onChange={alterar('senha')} />
              <small className="ajuda">Mínimo de 8 caracteres.</small>
            </label>
            <label>
              Confirmação de senha *
              <input type="password" required maxLength={72} autoComplete="new-password"
                value={form.confirmacao} onChange={alterar('confirmacao')} />
            </label>
          </div>
        )}

        <div className="linha-campos">
          <label>
            Perfil de acesso *
            <select value={form.perfil} onChange={alterar('perfil')}>
              <option value="OPERADOR">Operador</option>
              <option value="ADMINISTRADOR">Administrador</option>
            </select>
            <small className="ajuda">
              {form.perfil === 'ADMINISTRADOR'
                ? 'Acesso completo, inclusive cadastros, fornecedores e usuários.'
                : 'Consulta o estoque e registra entradas e saídas.'}
            </small>
          </label>
          <label>
            Situação *
            <select value={form.ativo} onChange={alterar('ativo')}>
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </select>
            <small className="ajuda">Usuários inativos não conseguem entrar.</small>
          </label>
        </div>

        <div className="rodape-formulario">
          <a href={voltarPara} className="botao">Cancelar</a>
          <button type="submit" className="botao botao-primario" disabled={salvando}>
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar usuário'}
          </button>
        </div>
      </form>
    </>
  )
}
