package br.com.inventech.estoque.service;

import br.com.inventech.estoque.dto.AlertasResponse;
import br.com.inventech.estoque.dto.ProdutoResponse;
import br.com.inventech.estoque.model.NivelEstoque;
import br.com.inventech.estoque.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** RF07 — alertas de estoque, calculados na hora a partir das quantidades do banco. */
@Service
public class AlertaService {

    private final ProdutoRepository produtoRepository;
    private final ClassificacaoEstoque classificacao;

    public AlertaService(ProdutoRepository produtoRepository, ClassificacaoEstoque classificacao) {
        this.produtoRepository = produtoRepository;
        this.classificacao = classificacao;
    }

    /** Produtos que precisam de reposição (baixo, crítico ou zerado), do menor saldo para o maior. */
    @Transactional(readOnly = true)
    public AlertasResponse listar() {
        List<ProdutoResponse> alertas = produtoRepository.findAllByOrderByQuantidadeAscNomeAsc().stream()
                .map(p -> ProdutoResponse.de(p, classificacao.classificar(p)))
                .filter(p -> p.nivelEstoque() != NivelEstoque.NORMAL)
                .toList();
        return new AlertasResponse(classificacao.getProporcaoCritica(), alertas);
    }
}
