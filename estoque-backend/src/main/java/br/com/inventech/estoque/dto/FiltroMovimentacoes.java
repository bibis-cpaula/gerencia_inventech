package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.TipoMovimentacao;

import java.time.LocalDate;

/**
 * Filtros do histórico. Todos são opcionais.
 * "inicio" e "fim" incluem o dia inteiro; "ordem" é "desc" (mais recentes primeiro) ou "asc";
 * "limite" devolve só as N primeiras (ex.: as 10 mais recentes).
 */
public record FiltroMovimentacoes(
        Long produtoId,
        TipoMovimentacao tipo,
        Long usuarioId,
        LocalDate inicio,
        LocalDate fim,
        String busca,
        String ordem,
        Integer limite
) {
}
