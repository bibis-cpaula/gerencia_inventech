package br.com.inventech.estoque.exception;

/** Resposta HTTP 404 — ex.: produto inexistente. */
public class RecursoNaoEncontradoException extends RuntimeException {
    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}
