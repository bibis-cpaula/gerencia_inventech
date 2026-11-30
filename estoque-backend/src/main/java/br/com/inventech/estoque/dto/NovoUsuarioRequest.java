package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.Perfil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Cadastro de usuário (só administrador). A senha inicial é guardada como hash. */
public record NovoUsuarioRequest(
        @NotBlank(message = "Informe o nome completo")
        @Size(max = 150, message = "O nome pode ter no máximo 150 caracteres")
        String nome,

        @NotBlank(message = "Informe o e-mail")
        @Email(message = "E-mail inválido")
        @Size(max = 150, message = "O e-mail pode ter no máximo 150 caracteres")
        String email,

        @NotBlank(message = "Informe a senha inicial")
        @Size(min = 8, max = 72, message = "A senha deve ter de 8 a 72 caracteres")
        String senha,

        @NotNull(message = "Escolha o perfil de acesso")
        Perfil perfil,

        /** Situação: ativo (padrão) ou inativo. */
        Boolean ativo
) {
}
