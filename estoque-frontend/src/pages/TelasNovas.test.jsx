import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api'
import Alertas from './Alertas'
import Fornecedores from './Fornecedores'
import Usuarios from './Usuarios'

vi.mock('../api', () => ({
  api: {
    listarAlertas: vi.fn(),
    listarFornecedores: vi.fn(),
    alterarSituacaoFornecedor: vi.fn(),
    listarUsuarios: vi.fn(),
  },
}))

const produto = (id, codigo, quantidade, estoqueMinimo, nivelEstoque, fornecedorNome = null) => ({
  id, codigo, nome: `Pastilha ${codigo}`, unidade: 'UN', quantidade, estoqueMinimo, nivelEstoque, fornecedorNome,
})

describe('Telas novas', () => {
  beforeEach(() => vi.resetAllMocks())

  it('Alertas: conta cada situação e filtra pela situação escolhida', async () => {
    api.listarAlertas.mockResolvedValue({
      proporcaoCritica: 0.5,
      produtos: [
        produto(1, 'ZER-1', 0, 10, 'ZERADO', 'Sandvik'),
        produto(2, 'CRI-1', 4, 10, 'CRITICO', 'Iscar'),
        produto(3, 'BAI-1', 8, 10, 'BAIXO'),
      ],
    })
    render(<Alertas />)

    await screen.findByText('ZER-1')
    expect(screen.getByText(/até 50% do mínimo/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'ZER-1' }).getAttribute('href')).toBe('#/produtos/1')
    expect(screen.getAllByRole('link', { name: 'Registrar entrada' })[0].getAttribute('href')).toBe('#/movimentar?produto=1')

    fireEvent.change(screen.getByLabelText('Filtrar por situação'), { target: { value: 'BAIXO' } })
    expect(screen.queryByText('ZER-1')).toBeNull()
    expect(screen.getByText('BAI-1')).toBeTruthy()
  })

  it('Fornecedores: mostra os totais e desativa pelo botão da tabela', async () => {
    const sandvik = { id: 1, nome: 'Sandvik', cnpj: '11222333000181', ativo: true }
    api.listarFornecedores.mockResolvedValue([sandvik, { id: 2, nome: 'Iscar', ativo: false }])
    api.alterarSituacaoFornecedor.mockResolvedValue({ ...sandvik, ativo: false })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<Fornecedores />)

    expect(await screen.findByText('11.222.333/0001-81')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Desativar' }))
    expect(await screen.findByText('Fornecedor Sandvik desativado.')).toBeTruthy()
    expect(api.alterarSituacaoFornecedor).toHaveBeenCalledWith(sandvik, false)
  })

  it('Usuários: mostra perfis e situação', async () => {
    api.listarUsuarios.mockResolvedValue([
      { id: 1, nome: 'Ana', email: 'ana@dda.com', perfil: 'ADMINISTRADOR', ativo: true, criadoEm: '2026-10-01T10:00:00' },
      { id: 2, nome: 'Beto', email: 'beto@dda.com', perfil: 'OPERADOR', ativo: false, criadoEm: '2026-10-02T10:00:00' },
    ])
    render(<Usuarios />)

    expect(await screen.findByText('beto@dda.com')).toBeTruthy()
    expect(screen.getAllByText('Administrador').length).toBeGreaterThan(0)
    expect(screen.getByText('Inativo')).toBeTruthy()
  })
})
