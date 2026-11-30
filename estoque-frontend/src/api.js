// Todas as chamadas à API REST (backend Spring Boot) ficam aqui.
import { encerrarSessao, obterSessao } from './sessao'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

async function request(caminho, opcoes = {}) {
  const token = obterSessao()?.token
  let resposta
  try {
    resposta = await fetch(BASE_URL + caminho, {
      ...opcoes,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opcoes.headers,
      },
    })
  } catch {
    throw new Error('Não foi possível conectar à API. Verifique se o backend está rodando.')
  }

  if (!resposta.ok) {
    // Nos erros, o backend devolve { mensagem: "..." }
    const erro = await resposta.json().catch(() => null)
    // Login vencido, encerrado ou usuário desativado: volta para a tela de login
    if (resposta.status === 401 && token) encerrarSessao()
    throw new Error(erro?.mensagem ?? `Erro ${resposta.status}`)
  }
  if (resposta.status === 204) return null
  return resposta.json()
}

/** Monta "?chave=valor&..." ignorando os filtros vazios. */
function consulta(filtros) {
  const params = new URLSearchParams()
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== null && valor !== '') params.set(chave, valor)
  }
  const texto = params.toString()
  return texto ? `?${texto}` : ''
}

const json = (metodo, dados) => ({ method: metodo, body: JSON.stringify(dados) })

export const api = {
  /** POST /auth/login → { token, usuario } */
  entrar: (email, senha) => request('/auth/login', json('POST', { email, senha })),

  /** POST /auth/logout */
  sair: () => request('/auth/logout', { method: 'POST' }),

  /** GET /auth/eu (dados atualizados de quem está logado) */
  usuarioLogado: () => request('/auth/eu'),

  /** GET /produtos  (busca opcional por código, nome ou descrição) */
  listarProdutos: (busca = '') => request(`/produtos${consulta({ busca })}`),

  /** GET /produtos/{id} */
  buscarProduto: (id) => request(`/produtos/${id}`),

  /** POST /produtos */
  cadastrarProduto: (dados) => request('/produtos', json('POST', dados)),

  /** PUT /produtos/{id} */
  editarProduto: (id, dados) => request(`/produtos/${id}`, json('PUT', dados)),

  /** DELETE /produtos/{id} */
  excluirProduto: (id) => request(`/produtos/${id}`, { method: 'DELETE' }),

  /** POST /movimentacoes  (tipo: "ENTRADA" ou "SAIDA"; o responsável é quem está logado) */
  registrarMovimentacao: (produtoId, tipo, quantidade, observacao) =>
    request('/movimentacoes', json('POST', { produtoId, tipo, quantidade, observacao })),

  /** GET /movimentacoes  (filtros opcionais: produtoId, tipo, usuarioId, inicio, fim, busca, ordem, limite) */
  listarMovimentacoes: (filtros = {}) => request(`/movimentacoes${consulta(filtros)}`),

  /** GET /movimentacoes/{id} */
  buscarMovimentacao: (id) => request(`/movimentacoes/${id}`),

  /** GET /movimentacoes/resumo → { total, entradas, saidas, hoje } */
  resumoMovimentacoes: () => request('/movimentacoes/resumo'),

  /** GET /movimentacoes/responsaveis → [{ id, nome }] */
  listarResponsaveis: () => request('/movimentacoes/responsaveis'),

  /** POST /movimentacoes/{id}/estorno  (somente administrador) */
  estornarMovimentacao: (id, motivo) => request(`/movimentacoes/${id}/estorno`, json('POST', { motivo })),

  /** GET /alertas → { proporcaoCritica, produtos } */
  listarAlertas: () => request('/alertas'),

  /** GET /fornecedores */
  listarFornecedores: () => request('/fornecedores'),

  /** GET /fornecedores/{id} */
  buscarFornecedor: (id) => request(`/fornecedores/${id}`),

  /** POST /fornecedores  (somente administrador) */
  cadastrarFornecedor: (dados) => request('/fornecedores', json('POST', dados)),

  /** PUT /fornecedores/{id}  (somente administrador; também ativa e desativa) */
  editarFornecedor: (id, dados) => request(`/fornecedores/${id}`, json('PUT', dados)),

  /** Ativa ou desativa um fornecedor (PUT com os dados atuais e a nova situação) */
  alterarSituacaoFornecedor: ({ id, criadoEm, ...dados }, ativo) =>
    request(`/fornecedores/${id}`, json('PUT', { ...dados, ativo })),

  /** GET /usuarios  (somente administrador) */
  listarUsuarios: () => request('/usuarios'),

  /** GET /usuarios/{id} */
  buscarUsuario: (id) => request(`/usuarios/${id}`),

  /** POST /usuarios */
  cadastrarUsuario: (dados) => request('/usuarios', json('POST', dados)),

  /** PUT /usuarios/{id}  (nome, email, perfil e ativo) */
  editarUsuario: (id, dados) => request(`/usuarios/${id}`, json('PUT', dados)),

  /** Muda só o perfil e/ou a situação de um usuário, mantendo nome e e-mail */
  alterarAcessoUsuario: (usuario, mudancas) =>
    request(`/usuarios/${usuario.id}`, json('PUT', {
      nome: usuario.nome, email: usuario.email, perfil: usuario.perfil, ativo: usuario.ativo, ...mudancas,
    })),

  /** PUT /usuarios/{id}/senha */
  redefinirSenha: (id, senha) => request(`/usuarios/${id}/senha`, json('PUT', { senha })),
}
