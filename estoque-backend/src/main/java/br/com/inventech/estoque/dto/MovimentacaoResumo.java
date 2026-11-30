package br.com.inventech.estoque.dto;

/** Indicadores da tela de Movimentação de Estoque. */
public record MovimentacaoResumo(long total, long entradas, long saidas, long hoje) {
}
