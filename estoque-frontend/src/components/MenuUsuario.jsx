import { api } from '../api'
import { ehAdministrador, encerrarSessao, useSessao } from '../sessao'

/** Nome e perfil de quem está logado, com o botão Sair. Aparece na barra superior e na tela inicial. */
export default function MenuUsuario() {
  const usuario = useSessao()?.usuario
  if (!usuario) return null

  async function sair() {
    await api.sair().catch(() => {}) // mesmo sem conseguir avisar o backend, sai deste navegador
    encerrarSessao()
    window.location.hash = '/'
  }

  return (
    <div className="menu-usuario">
      <span className="menu-usuario-nome">
        {usuario.nome}
        <small>{ehAdministrador(usuario) ? 'Administrador' : 'Operador'}</small>
      </span>
      <button type="button" className="menu-usuario-sair" onClick={sair}>Sair</button>
    </div>
  )
}
