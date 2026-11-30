package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.Fornecedor;
import br.com.inventech.estoque.model.NivelEstoque;
import br.com.inventech.estoque.model.Produto;

import java.math.BigDecimal;

public record ProdutoResponse(
        Long id,
        String codigo,
        String nome,
        String descricao,
        String unidade,
        BigDecimal quantidade,
        BigDecimal estoqueMinimo,
        boolean estoqueBaixo,
        String situacao,
        NivelEstoque nivelEstoque,
        Long fornecedorId,
        String fornecedorNome
) {
    public static ProdutoResponse de(Produto p, NivelEstoque nivel) {
        Fornecedor f = p.getFornecedor();
        return new ProdutoResponse(
                p.getId(), p.getCodigo(), p.getNome(), p.getDescricao(), p.getUnidade(),
                p.getQuantidade(), p.getEstoqueMinimo(),
                p.isEstoqueBaixo(),
                p.isEstoqueBaixo() ? "ESTOQUE_BAIXO" : "NORMAL",
                nivel,
                f == null ? null : f.getId(),
                f == null ? null : f.getNome());
    }
}
