import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from './api'

/** Imita a resposta do fetch. Sem corpo, o .json() falha como no navegador. */
function resposta(status, corpo) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => (corpo === undefined ? Promise.reject(new SyntaxError('sem corpo')) : Promise.resolve(corpo)),
  }
}

/** Troca o fetch do navegador por uma função falsa que devolve a resposta informada. */
function simularFetch(respostaFalsa) {
  const fetch = vi.fn().mockResolvedValue(respostaFalsa)
  vi.stubGlobal('fetch', fetch)
  return fetch
}

afterEach(() => vi.unstubAllGlobals())

describe('api', () => {
  it('envia a movimentação como JSON para /movimentacoes', async () => {
    const fetch = simularFetch(resposta(201, { id: 7 }))

    expect(await api.registrarMovimentacao(1, 'SAIDA', 2.5)).toEqual({ id: 7 })

    const [url, opcoes] = fetch.mock.calls[0]
    expect(url).toMatch(/\/movimentacoes$/)
    expect(opcoes.method).toBe('POST')
    expect(opcoes.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(opcoes.body)).toEqual({ produtoId: 1, tipo: 'SAIDA', quantidade: 2.5 })
  })

  it('codifica o termo de busca na URL', async () => {
    const fetch = simularFetch(resposta(200, []))
    await api.listarProdutos('CNMG 12/04')
    // URLSearchParams codifica o espaço como "+"
    expect(fetch.mock.calls[0][0]).toMatch(/\/produtos\?busca=CNMG\+12%2F04$/)
  })

  it('usa a mensagem de erro enviada pelo backend', async () => {
    simularFetch(resposta(422, { mensagem: 'Estoque insuficiente' }))
    await expect(api.registrarMovimentacao(1, 'SAIDA', 99)).rejects.toThrow('Estoque insuficiente')
  })

  it('mostra o código HTTP quando o erro vem sem mensagem', async () => {
    simularFetch(resposta(500))
    await expect(api.buscarProduto(1)).rejects.toThrow('Erro 500')
  })

  it('avisa quando não consegue falar com o backend', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(api.listarProdutos()).rejects.toThrow('Não foi possível conectar à API')
  })

  it('devolve null quando a resposta não tem conteúdo (exclusão)', async () => {
    simularFetch(resposta(204))
    expect(await api.excluirProduto(1)).toBeNull()
  })
})
