package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.Perfil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Edição de usuário (só administrador). A senha muda por outro caminho: PUT /usuarios/{id}/senha. */
public record UsuarioRequest(
        @NotBlank(message = "Informe o nome completo")
        @Size(max = 150, message = "O nome pode ter no máximo 150 caracteres")
        String nome,

        @NotBlank(message = "Informe o e-mail")
        @Email(message = "E-mail inválido")
        @Size(max = 150, message = "O e-mail pode ter no máximo 150 caracteres")
        String email,

        @NotNull(message = "Escolha o perfil de acesso")
        Perfil perfil,

        @NotNull(message = "Informe a situação (ativo ou inativo)")
        Boolean ativo
) {
}
