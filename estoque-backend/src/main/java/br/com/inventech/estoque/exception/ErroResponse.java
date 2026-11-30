package br.com.inventech.estoque.exception;

import java.time.LocalDateTime;
import java.util.List;

/** Formato padrão de erro da API. O frontend exibe o campo "mensagem". */
public record ErroResponse(int status, String mensagem, List<String> detalhes, LocalDateTime data) {
    public ErroResponse(int status, String mensagem, List<String> detalhes) {
        this(status, mensagem, detalhes, LocalDateTime.now());
    }
}
