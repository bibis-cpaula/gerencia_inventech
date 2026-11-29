package br.com.inventech.estoque;

import br.com.inventech.estoque.model.Produto;
import br.com.inventech.estoque.repository.ProdutoRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

/**
 * Testa as regras que ficam no próprio banco, fora das validações do backend.
 * Rodar com: ./mvnw test
 */
@SpringBootTest
class BancoDeDadosTest {

    @Autowired
    ProdutoRepository produtoRepository;

    /**
     * O ProdutoService já recusa código repetido, mas dois cadastros ao mesmo tempo passam
     * pela verificação juntos. Nesse caso quem barra é o banco, como no Supabase ("abc" = "ABC").
     */
    @Test
    @Transactional
    void bancoRecusaCodigoRepetidoComMaiusculasDiferentes() {
        produtoRepository.saveAndFlush(produto("abc-1"));
        assertThrows(DataIntegrityViolationException.class,
                () -> produtoRepository.saveAndFlush(produto("ABC-1")));
    }

    /** Os dois scripts do banco precisam ter os mesmos comandos (ver docs/SUPABASE.md). */
    @Test
    void scriptsDoBancoEstaoIguais() throws IOException {
        // Caminhos relativos à pasta estoque-backend, de onde o mvnw roda
        assertEquals(comandosSql("../database/estoque_db.sql"),
                comandosSql("src/main/resources/schema-postgresql.sql"),
                "database/estoque_db.sql e schema-postgresql.sql estão diferentes: altere os dois juntos");
    }

    /** Linhas do script sem os comentários (--) e sem linhas em branco. */
    private static List<String> comandosSql(String caminho) throws IOException {
        return Files.readAllLines(Path.of(caminho)).stream()
                .map(String::strip)
                .filter(linha -> !linha.isEmpty() && !linha.startsWith("--"))
                .toList();
    }

    private static Produto produto(String codigo) {
        Produto produto = new Produto();
        produto.setCodigo(codigo);
        produto.setNome("Pastilha teste");
        produto.setUnidade("UN");
        produto.setQuantidade(BigDecimal.ZERO);
        produto.setEstoqueMinimo(BigDecimal.ZERO);
        return produto;
    }
}
