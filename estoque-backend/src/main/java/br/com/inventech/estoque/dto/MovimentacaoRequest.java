package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.TipoMovimentacao;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record MovimentacaoRequest(
        @NotNull(message = "Selecione o produto")
        Long produtoId,

        @NotNull(message = "Selecione o tipo (ENTRADA ou SAIDA)")
        TipoMovimentacao tipo,

        @NotNull(message = "Informe a quantidade")
        @DecimalMin(value = "0", inclusive = false, message = "A quantidade deve ser maior que zero")
        @Digits(integer = 8, fraction = 2, message = "Quantidade inválida (máx. 2 casas decimais)")
        BigDecimal quantidade,

        @Size(max = 500, message = "A observação pode ter no máximo 500 caracteres")
        String observacao
) {
}
