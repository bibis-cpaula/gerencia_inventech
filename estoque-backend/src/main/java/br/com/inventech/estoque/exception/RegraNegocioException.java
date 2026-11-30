package br.com.inventech.estoque.exception;

/** Resposta HTTP 422 — regra de negócio violada (ex.: saída maior que o estoque). */
public class RegraNegocioException extends RuntimeException {
    public RegraNegocioException(String mensagem) {
        super(mensagem);
    }
}
