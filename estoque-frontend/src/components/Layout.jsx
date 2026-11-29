import { ehAdministrador, useSessao } from '../sessao'
import Logo from './Logo'
import MenuUsuario from './MenuUsuario'

const links = [
  { secao: 'produtos', rotulo: 'Produtos' },
  { secao: 'movimentar', rotulo: 'Movimentar Estoque' },
  { secao: 'historico', rotulo: 'Histórico' },
  { secao: 'alertas', rotulo: 'Alertas' },
  { secao: 'fornecedores', rotulo: 'Fornecedores', somenteAdmin: true },
  { secao: 'usuarios', rotulo: 'Usuários', somenteAdmin: true },
]

/** Barra superior + conteúdo. Usado em todas as telas, menos na inicial e no login. */
export default function Layout({ secao, children }) {
  const admin = ehAdministrador(useSessao()?.usuario)
  return (
    <>
      <header className="topo">
        <div className="topo-conteudo">
          <a href="#/" className="marca" aria-label="Inventech — voltar ao início">
            <Logo tamanho={30} />
            <span>Inventech</span>
          </a>
          <nav aria-label="Menu principal">
            {links.filter((l) => admin || !l.somenteAdmin).map((l) => (
              <a key={l.secao} href={`#/${l.secao}`} className={secao === l.secao ? 'ativo' : ''}
                aria-current={secao === l.secao ? 'page' : undefined}>
                {l.rotulo}
              </a>
            ))}
          </nav>
          <MenuUsuario />
        </div>
      </header>
      <main className="conteudo">{children}</main>
    </>
  )
}
