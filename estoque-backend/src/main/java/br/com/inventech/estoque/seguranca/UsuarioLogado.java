package br.com.inventech.estoque.seguranca;

import br.com.inventech.estoque.model.Perfil;
import br.com.inventech.estoque.model.Usuario;

/**
 * Quem está fazendo a requisição. Vem sempre do token de login (FiltroToken),
 * nunca do corpo da requisição: ninguém registra nada em nome de outra pessoa.
 */
public record UsuarioLogado(Long id, String nome, String email, Perfil perfil) {

    public static UsuarioLogado de(Usuario u) {
        return new UsuarioLogado(u.getId(), u.getNome(), u.getEmail(), u.getPerfil());
    }
}
