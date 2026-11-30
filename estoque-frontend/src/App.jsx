import { useEffect } from 'react'
import { api } from './api'
import Layout from './components/Layout'
import Alertas from './pages/Alertas'
import FornecedorDetalhes from './pages/FornecedorDetalhes'
import FornecedorFormulario from './pages/FornecedorFormulario'
import Fornecedores from './pages/Fornecedores'
import Historico from './pages/Historico'
import Inicio from './pages/Inicio'
import Login from './pages/Login'
import MovimentacaoDetalhes from './pages/MovimentacaoDetalhes'
import Movimentar from './pages/Movimentar'
import ProdutoDetalhes from './pages/ProdutoDetalhes'
import ProdutoFormulario from './pages/ProdutoFormulario'
import Produtos from './pages/Produtos'
import UsuarioDetalhes from './pages/UsuarioDetalhes'
import UsuarioFormulario from './pages/UsuarioFormulario'
import Usuarios from './pages/Usuarios'
import { useRota } from './router'
import { ehAdministrador, obterSessao, salvarSessao, useSessao } from './sessao'

/**
 * Rotas do sistema (sem login, qualquer rota mostra a tela de Login):
 *  #/                       Tela inicial (menu)
 *  #/produtos               Lista de produtos   (?filtro=baixo mostra só estoque baixo)
 *  #/produtos/novo          Cadastro de produto            (administrador)
 *  #/produtos/:id           Detalhes do produto
 *  #/produtos/:id/editar    Edição do produto              (administrador)
 *  #/movimentar             Movimentação de estoque (?produto=id já abre o formulário com o produto)
 *  #/historico              Histórico           (?produto=id já filtra o produto)
 *  #/historico/:id          Detalhes de uma movimentação e estorno
 *  #/alertas                Alertas de estoque
 *  #/fornecedores[/novo|/:id|/:id/editar]   Fornecedores   (administrador)
 *  #/usuarios[/novo|/:id|/:id/editar]       Usuários       (administrador)
 */
export default function App() {
  const sessao = useSessao()
  const { partes, params } = useRota()
  const [secao, id, acao] = partes
  const produtoDaUrl = Number(params.get('produto')) || undefined
  const token = sessao?.token

  // Ao abrir já logado, atualiza nome e perfil (um administrador pode ter mudado desde o login)
  useEffect(() => {
    if (!token) return
    api.usuarioLogado()
      .then((usuario) => {
        if (obterSessao()?.token === token) salvarSessao({ token, usuario })
      })
      .catch(() => {})
  }, [token])

  if (!sessao) return <Login />
  if (!secao) return <Inicio />

  const admin = ehAdministrador(sessao.usuario)
  let pagina = <NaoEncontrada />
  if (secao === 'produtos') {
    if (!id) pagina = <Produtos somenteBaixo={params.get('filtro') === 'baixo'} />
    else if (id === 'novo') pagina = admin ? <ProdutoFormulario /> : <AcessoNegado />
    else if (acao === 'editar') pagina = admin ? <ProdutoFormulario key={id} id={Number(id)} /> : <AcessoNegado />
    else pagina = <ProdutoDetalhes key={id} id={Number(id)} />
  } else if (secao === 'movimentar') {
    pagina = <Movimentar key={produtoDaUrl} produtoInicial={produtoDaUrl} />
  } else if (secao === 'historico') {
    pagina = id
      ? <MovimentacaoDetalhes key={id} id={Number(id)} />
      : <Historico key={produtoDaUrl} produtoInicial={produtoDaUrl} />
  } else if (secao === 'alertas') {
    pagina = <Alertas />
  } else if (secao === 'fornecedores') {
    pagina = admin ? paginaDeCadastro(id, acao, Fornecedores, FornecedorFormulario, FornecedorDetalhes) : <AcessoNegado />
  } else if (secao === 'usuarios') {
    pagina = admin ? paginaDeCadastro(id, acao, Usuarios, UsuarioFormulario, UsuarioDetalhes) : <AcessoNegado />
  }

  return <Layout secao={secao}>{pagina}</Layout>
}

/** Lista (#/x), cadastro (#/x/novo), detalhes (#/x/:id) e edição (#/x/:id/editar). */
function paginaDeCadastro(id, acao, Lista, Formulario, Detalhes) {
  if (!id) return <Lista />
  if (id === 'novo') return <Formulario />
  if (acao === 'editar') return <Formulario key={id} id={Number(id)} />
  return <Detalhes key={id} id={Number(id)} />
}

function NaoEncontrada() {
  return (
    <div className="vazio">
      Página não encontrada. <a href="#/">Voltar ao início</a>
    </div>
  )
}

function AcessoNegado() {
  return (
    <div className="vazio">
      Seu perfil não tem permissão para acessar esta página. <a href="#/">Voltar ao início</a>
    </div>
  )
}
