import { describe, expect, it } from 'vitest'
import { arredondar, formatarNumero, montarCSV } from './util'

describe('formatarNumero', () => {
  it('usa o formato brasileiro, com no máximo 2 casas decimais', () => {
    expect(formatarNumero(1234.5)).toBe('1.234,5')
    expect(formatarNumero(10.257)).toBe('10,26')
    expect(formatarNumero(8)).toBe('8')
  })
})

describe('arredondar', () => {
  it('arredonda para 2 casas sem erros de ponto flutuante', () => {
    expect(arredondar(0.1 + 0.2)).toBe(0.3)
    expect(arredondar('2.346')).toBe(2.35)
    expect(arredondar('10.5')).toBe(10.5)
  })
})

describe('montarCSV (RF10)', () => {
  it('separa por ";" e escreve os números como o Excel brasileiro espera', () => {
    const csv = montarCSV(['Código', 'Quantidade'], [['CNMG-120408', 1234.5], ['TNMG-160408', 8]])
    expect(csv).toBe('Código;Quantidade\r\nCNMG-120408;1234,5\r\nTNMG-160408;8')
  })

  it('coloca entre aspas os textos que têm ";" ou aspas', () => {
    expect(montarCSV(['Nome'], [['Pastilha "R" 0,8; aço']])).toBe('Nome\r\n"Pastilha ""R"" 0,8; aço"')
  })
})
