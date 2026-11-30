package br.com.inventech.estoque.model;

/** Situação do estoque usada nos alertas (RF07). A regra fica em Produto.nivelEstoque. */
public enum NivelEstoque {
    NORMAL,
    BAIXO,
    CRITICO,
    ZERADO
}
