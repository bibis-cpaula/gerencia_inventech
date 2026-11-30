package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.Perfil;
import br.com.inventech.estoque.model.Usuario;

import java.time.LocalDateTime;

/** Dados de um usuário. Nunca inclui a senha (nem o hash dela). */
public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        Perfil perfil,
        boolean ativo,
        LocalDateTime criadoEm
) {
    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNome(), u.getEmail(), u.getPerfil(), u.isAtivo(), u.getCriadoEm());
    }
}
