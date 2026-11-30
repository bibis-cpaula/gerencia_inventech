package br.com.inventech.estoque.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Tela de Alertas: os produtos que precisam de reposição e a regra usada
 * ("proporcaoCritica" = fração do estoque mínimo que já conta como crítico).
 */
public record AlertasResponse(BigDecimal proporcaoCritica, List<ProdutoResponse> produtos) {
}
