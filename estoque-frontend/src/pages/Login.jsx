import { useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso'
import { navegar } from '../router'
import { salvarSessao } from '../sessao'

/** Tela de login. A mesma tela serve para administradores e operadores. */
export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)
  const [entrando, setEntrando] = useState(false)
  const [mostrarAjuda, setMostrarAjuda] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setErro(null)
    setEntrando(true)
    try {
      const { token, usuario } = await api.entrar(email.trim(), senha)
      navegar('/') // depois do login, sempre a tela inicial
      salvarSessao({ token, usuario })
    } catch (e) {
      setErro(e.message)
      setEntrando(false)
    }
  }

  return (
    <main className="login">
      <section className="login-painel">
        <p className="login-marca">DDA Metalúrgica</p>
        <p className="login-slogan">Uma experiência mais fácil e organizada para o seu gerenciamento</p>
      </section>

      <section className="login-area">
        <form className="login-formulario" onSubmit={entrar}>
          <div>
            <h1>Entrar na conta</h1>
            <p className="subtitulo">Informe suas credenciais de acesso</p>
          </div>

          <Aviso tipo="erro" texto={erro} />

          <label>
            E-mail
            <input type="email" required autoFocus autoComplete="username" placeholder="SeuEmail@gmail.com"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Senha
            <input type="password" required autoComplete="current-password" placeholder="••••••••••••"
              value={senha} onChange={(e) => setSenha(e.target.value)} />
          </label>

          <button type="submit" className="botao botao-primario botao-largo" disabled={entrando}>
            {entrando ? 'Entrando...' : 'Entrar'}
          </button>
          <button type="button" className="login-esqueci" aria-expanded={mostrarAjuda}
            onClick={() => setMostrarAjuda((v) => !v)}>
            Esqueceu a senha?
          </button>
          {mostrarAjuda && (
            <p className="login-ajuda">
              Peça a um administrador do sistema para redefinir sua senha na tela de Usuários.
            </p>
          )}
        </form>
      </section>
    </main>
  )
}
