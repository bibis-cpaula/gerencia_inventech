package br.com.inventech.estoque.exception;

/** Resposta HTTP 401 — e-mail ou senha inválidos, ou usuário desativado. */
public class NaoAutorizadoException extends RuntimeException {
    public NaoAutorizadoException(String mensagem) {
        super(mensagem);
    }
}
