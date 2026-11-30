// Funções auxiliares de formatação e exportação.

/** 1234.5 → "1.234,5" */
export function formatarNumero(valor) {
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

/** Arredonda para 2 casas, evitando resultados como 0.1 + 0.2 = 0.30000000000000004 */
export function arredondar(valor) {
  return Math.round(Number(valor) * 100) / 100
}

/** "2026-10-30T14:05:00" → "30/10/2026 14:05" */
export function formatarData(iso) {
  return `${formatarDia(iso)} ${formatarHora(iso)}`
}

/** "2026-10-30T14:05:00" → "30/10/2026" */
export function formatarDia(iso) {
  return new Date(iso).toLocaleDateString('pt-BR')
}

/** "2026-10-30T14:05:00" → "14:05" */
export function formatarHora(iso) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

/** Só letras e números, em maiúsculas: "12.345.678/0001-95" → "12345678000195" */
export function limparCnpj(texto) {
  return String(texto ?? '').replace(/[^0-9a-z]/gi, '').toUpperCase()
}

/** "12345678000195" → "12.345.678/0001-95" (CNPJ incompleto volta como estava) */
export function formatarCnpj(cnpj) {
  const c = limparCnpj(cnpj)
  if (c.length !== 14) return cnpj ?? ''
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`
}

/**
 * Confere os dígitos verificadores do CNPJ (mesma regra do backend).
 * Aceita o CNPJ alfanumérico: cada caractere vale o código ASCII menos 48.
 */
export function validarCnpj(texto) {
  const c = limparCnpj(texto)
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || new Set(c).size === 1) return false
  const digito = (quantidade) => {
    let soma = 0
    let peso = quantidade - 7
    for (let i = 0; i < quantidade; i++) {
      soma += (c.charCodeAt(i) - 48) * peso
      peso = peso === 2 ? 9 : peso - 1
    }
    const resto = soma % 11
    return resto < 2 ? 0 : 11 - resto
  }
  return digito(12) === Number(c[12]) && digito(13) === Number(c[13])
}

/**
 * Monta o conteúdo de um CSV que abre direto no Excel (separador ";").
 * linhas: lista de listas, ex.: [["CNMG", 10], ["TNMG", 5]]
 */
export function montarCSV(cabecalho, linhas) {
  const celula = (v) => {
    const texto = typeof v === 'number' ? formatarNumero(v).replace(/\./g, '') : String(v ?? '')
    return /[";\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto
  }
  return [cabecalho, ...linhas].map((l) => l.map(celula).join(';')).join('\r\n')
}

/** Gera e baixa o arquivo CSV (o conteúdo vem de montarCSV). */
export function baixarCSV(nomeArquivo, cabecalho, linhas) {
  const conteudo = montarCSV(cabecalho, linhas)
  const blob = new Blob(['﻿' + conteudo], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = nomeArquivo
  link.click()
  URL.revokeObjectURL(link.href)
}

/** Data de hoje para o nome dos arquivos: 2026-10-30 */
export function hojeISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
