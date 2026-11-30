import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api'
import Movimentar from './Movimentar'

// As chamadas ao backend viram funções falsas, configuradas em cada teste
vi.mock('../api', () => ({
  api: {
    listarProdutos: vi.fn(),
    registrarMovimentacao: vi.fn(),
    buscarProduto: vi.fn(),
    resumoMovimentacoes: vi.fn(),
    listarMovimentacoes: vi.fn(),
  },
}))

const pastilha = {
  id: 1, codigo: 'CNMG-120408', nome: 'Pastilha CNMG 120408', unidade: 'UN',
  quantidade: 24, estoqueMinimo: 10, estoqueBaixo: false,
}

async function abrirTela() {
  render(<Movimentar produtoInicial={1} />)
  await screen.findByText('24 UN') // espera a lista de produtos carregar
}

function escolherSaida() {
  fireEvent.click(screen.getByRole('radio', { name: /Saída/ }))
}

function informarQuantidade(valor) {
  fireEvent.change(screen.getByLabelText(/Quantidade/), { target: { value: valor } })
}

const botaoRegistrar = () => screen.getByRole('button', { name: 'Registrar movimentação' })

describe('Tela Movimentar estoque', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    api.listarProdutos.mockResolvedValue([pastilha])
    api.resumoMovimentacoes.mockResolvedValue({ total: 0, entradas: 0, saidas: 0, hoje: 0 })
    api.listarMovimentacoes.mockResolvedValue([])
  })

  it('não deixa registrar uma saída maior que o estoque', async () => {
    await abrirTela()
    escolherSaida()
    informarQuantidade('30')

    expect(screen.getByText('A saída é maior que o estoque disponível (24 UN).')).toBeTruthy()
    expect(botaoRegistrar().disabled).toBe(true)
    fireEvent.click(botaoRegistrar())
    expect(api.registrarMovimentacao).not.toHaveBeenCalled()
  })

  it('registra uma entrada e mostra o novo saldo', async () => {
    api.registrarMovimentacao.mockResolvedValue({})
    api.buscarProduto.mockResolvedValue({ ...pastilha, quantidade: 74 })
    await abrirTela()
    informarQuantidade('50')
    expect(screen.getByText('Após registrar: 74 UN')).toBeTruthy()

    fireEvent.click(botaoRegistrar())

    expect((await screen.findByRole('status')).textContent)
      .toBe('Entrada de 50 UN registrada. Estoque atual: 74 UN.')
    expect(api.registrarMovimentacao).toHaveBeenCalledWith(1, 'ENTRADA', 50, undefined) // sem observação
  })

  it('mostra o erro do backend quando o estoque mudou antes de registrar', async () => {
    api.registrarMovimentacao.mockRejectedValue(
      new Error('Estoque insuficiente: há 20 UN disponíveis e foi solicitada a saída de 21'))
    await abrirTela()
    escolherSaida()
    informarQuantidade('21')

    fireEvent.click(botaoRegistrar())

    expect((await screen.findByRole('alert')).textContent).toContain('Estoque insuficiente: há 20 UN')
  })
})
