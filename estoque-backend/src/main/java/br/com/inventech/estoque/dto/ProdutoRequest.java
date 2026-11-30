package br.com.inventech.estoque.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/**
 * Dados enviados pelo frontend para cadastrar ou editar um produto.
 * "quantidadeInicial" só é usada no cadastro: na edição, a quantidade
 * muda apenas por entradas e saídas.
 */
public record ProdutoRequest(
        @NotBlank(message = "Informe o código")
        @Size(max = 50, message = "O código pode ter no máximo 50 caracteres")
        String codigo,

        @NotBlank(message = "Informe o nome")
        @Size(max = 150, message = "O nome pode ter no máximo 150 caracteres")
        String nome,

        @Size(max = 2000, message = "A descrição pode ter no máximo 2000 caracteres")
        String descricao,

        @Size(max = 10, message = "A unidade pode ter no máximo 10 caracteres")
        String unidade,

        @DecimalMin(value = "0", message = "A quantidade inicial não pode ser negativa")
        @Digits(integer = 8, fraction = 2, message = "Quantidade inválida (máx. 2 casas decimais)")
        BigDecimal quantidadeInicial,

        @NotNull(message = "Informe o estoque mínimo")
        @DecimalMin(value = "0", message = "O estoque mínimo não pode ser negativo")
        @Digits(integer = 8, fraction = 2, message = "Estoque mínimo inválido (máx. 2 casas decimais)")
        BigDecimal estoqueMinimo,

        /** Fabricante/fornecedor (opcional): o id de um fornecedor cadastrado. */
        Long fornecedorId
) {
}
