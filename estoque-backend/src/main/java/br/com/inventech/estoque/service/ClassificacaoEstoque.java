package br.com.inventech.estoque.service;

import br.com.inventech.estoque.model.NivelEstoque;
import br.com.inventech.estoque.model.Produto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * RF07 — classifica o estoque de cada produto (normal, baixo, crítico ou zerado).
 * A proporção do "crítico" é configurável em application.properties (app.estoque.proporcao-critica):
 * com 0.5, um produto com mínimo 10 fica crítico com 5 unidades ou menos.
 */
@Component
public class ClassificacaoEstoque {

    private final BigDecimal proporcaoCritica;

    public ClassificacaoEstoque(@Value("${app.estoque.proporcao-critica:0.5}") BigDecimal proporcaoCritica) {
        this.proporcaoCritica = proporcaoCritica;
    }

    public NivelEstoque classificar(Produto produto) {
        return produto.nivelEstoque(proporcaoCritica);
    }

    public BigDecimal getProporcaoCritica() {
        return proporcaoCritica;
    }
}
