package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.Movimentacao;
import br.com.inventech.estoque.model.TipoMovimentacao;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Uma movimentação do histórico. "estornoDeId" aparece quando ela é o estorno de outra;
 * "estornadaPorId" aparece quando ela já foi estornada.
 */
public record MovimentacaoResponse(
        Long id,
        Long produtoId,
        String produtoCodigo,
        String produtoNome,
        String unidade,
        String fabricante,
        TipoMovimentacao tipo,
        BigDecimal quantidade,
        LocalDateTime data,
        Long usuarioId,
        String responsavel,
        String observacao,
        Long estornoDeId,
        Long estornadaPorId
) {
    public static MovimentacaoResponse de(Movimentacao m, Long estornadaPorId) {
        var p = m.getProduto();
        var u = m.getUsuario();
        return new MovimentacaoResponse(
                m.getId(), p.getId(), p.getCodigo(), p.getNome(), p.getUnidade(),
                p.getFornecedor() == null ? null : p.getFornecedor().getNome(),
                m.getTipo(), m.getQuantidade(), m.getData(),
                u == null ? null : u.getId(),
                u == null ? null : u.getNome(),
                m.getObservacao(),
                m.getEstornoDe() == null ? null : m.getEstornoDe().getId(),
                estornadaPorId);
    }
}
