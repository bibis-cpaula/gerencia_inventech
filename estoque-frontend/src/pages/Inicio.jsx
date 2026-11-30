import { useEffect, useState } from 'react'
import { api } from '../api'
import Logo from '../components/Logo'
import MenuUsuario from '../components/MenuUsuario'
import { ehAdministrador, useSessao } from '../sessao'

const opcoes = [
  {
    href: '#/produtos', titulo: 'Produtos', texto: 'Consultar o estoque, cadastrar e editar produtos',
    icone: <path d="M4 7h16M4 12h16M4 17h10" />,
  },
  {
    href: '#/movimentar', titulo: 'Movimentar Estoque', texto: 'Registrar entradas e saídas',
    icone: <path d="M8 20V5m0 0L4 9m4-4 4 4M16 4v15m0 0-4-4m4 4 4-4" />,
  },
  {
    href: '#/historico', titulo: 'Histórico', texto: 'Consultar todas as movimentações',
    icone: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  },
  {
    href: '#/alertas', titulo: 'Alertas de Estoque', texto: 'Materiais que precisam de reposição',
    icone: <path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />,
  },
  {
    href: '#/fornecedores', titulo: 'Fornecedores', texto: 'Fabricantes e fornecedores das pastilhas', somenteAdmin: true,
    icone: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></>,
  },
  {
    href: '#/usuarios', titulo: 'Usuários', texto: 'Acessos e permissões do sistema', somenteAdmin: true,
    icone: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18.5 20a6.5 6.5 0 0 0-3-5.5" /></>,
  },
]

/** Tela 1 — Menu inicial. Simples e sem tabela de produtos. */
export default function Inicio() {
  // RF07 — alerta visual: quantos produtos estão no mínimo ou abaixo dele
  const [baixos, setBaixos] = useState(null)
  const [offline, setOffline] = useState(false)
  const admin = ehAdministrador(useSessao()?.usuario)

  useEffect(() => {
    api.listarProdutos()
      .then((produtos) => setBaixos(produtos.filter((p) => p.estoqueBaixo).length))
      .catch(() => setOffline(true))
  }, [])

  return (
    <main className="inicio">
      <MenuUsuario />
      <div className="inicio-cabecalho">
        <Logo tamanho={56} />
        <h1>Inventech</h1>
        <p>Controle de Estoque · DDA Metalúrgica</p>
      </div>

      <nav className="inicio-opcoes" aria-label="Menu principal">
        {opcoes.filter((o) => admin || !o.somenteAdmin).map((o) => (
          <a key={o.href} href={o.href} className="inicio-card">
            <span className="inicio-icone">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {o.icone}
              </svg>
            </span>
            <strong>{o.titulo}</strong>
            <span>{o.texto}</span>
          </a>
        ))}
      </nav>

      {baixos > 0 && (
        <a href="#/alertas" className="inicio-alerta">
          <span className="ponto-alerta" aria-hidden="true" />
          {baixos === 1 ? '1 produto está' : `${baixos} produtos estão`} com estoque baixo
          <span className="seta">Ver →</span>
        </a>
      )}
      {offline && (
        <p className="inicio-offline">Não foi possível conectar à API. Verifique se o backend está rodando.</p>
      )}
    </main>
  )
}
