package br.com.inventech.estoque.dto;

/** Resposta do login: o token vai no cabeçalho "Authorization: Bearer <token>" das próximas requisições. */
public record LoginResponse(String token, UsuarioResponse usuario) {
}
