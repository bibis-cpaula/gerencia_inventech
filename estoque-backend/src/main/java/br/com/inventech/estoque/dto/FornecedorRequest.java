package br.com.inventech.estoque.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Dados do cadastro e da edição de fornecedor. Só o nome é obrigatório. */
public record FornecedorRequest(
        @NotBlank(message = "Informe o nome ou a razão social")
        @Size(max = 150, message = "O nome pode ter no máximo 150 caracteres")
        String nome,

        /** Com ou sem pontuação. O dígito verificador é conferido no FornecedorService. */
        @Size(max = 18, message = "CNPJ inválido")
        String cnpj,

        @Size(max = 150, message = "O contato pode ter no máximo 150 caracteres")
        String contato,

        @Pattern(regexp = "^$|^[0-9()+\\-\\s]{8,20}$", message = "Telefone inválido")
        String telefone,

        @Email(message = "E-mail inválido")
        @Size(max = 150, message = "O e-mail pode ter no máximo 150 caracteres")
        String email,

        @Size(max = 255, message = "O endereço pode ter no máximo 255 caracteres")
        String endereco,

        @Size(max = 100, message = "A cidade pode ter no máximo 100 caracteres")
        String cidade,

        @Pattern(regexp = "^$|^[A-Za-z]{2}$", message = "Estado inválido: use a sigla, ex.: SC")
        String estado,

        @Size(max = 2000, message = "As observações podem ter no máximo 2000 caracteres")
        String observacoes,

        /** Situação: ativo (padrão) ou inativo. */
        Boolean ativo
) {
}
