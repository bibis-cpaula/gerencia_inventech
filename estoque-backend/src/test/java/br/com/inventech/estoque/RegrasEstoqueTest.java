package br.com.inventech.estoque;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Testa as regras de negócio chamando a API, como o frontend faz (logado como administrador).
 * Rodar com: ./mvnw test
 */
class RegrasEstoqueTest extends TesteDeApi {

    private ResultActions cadastrar(String codigo, String quantidade, String minimo) throws Exception {
        return mvc.perform(com(admin, post("/produtos")).contentType(MediaType.APPLICATION_JSON).content("""
                {"codigo":"%s","nome":"Pastilha teste","unidade":"un","quantidadeInicial":%s,"estoqueMinimo":%s}
                """.formatted(codigo, quantidade, minimo)));
    }

    private ResultActions movimentar(long produtoId, String tipo, String quantidade) throws Exception {
        return mvc.perform(com(admin, post("/movimentacoes")).contentType(MediaType.APPLICATION_JSON).content("""
                {"produtoId":%d,"tipo":"%s","quantidade":%s}""".formatted(produtoId, tipo, quantidade)));
    }

    private ResultActions consultar(String url) throws Exception {
        return mvc.perform(com(admin, get(url)));
    }

    /** Exemplo do documento: 100 + 50 = 150; 150 - 30 = 120; com mínimo 150 → estoque baixo. */
    @Test
    void entradaESaidaAtualizamOSaldo() throws Exception {
        cadastrar("P-1", "100", "150").andExpect(status().isCreated());

        movimentar(1, "ENTRADA", "50").andExpect(status().isCreated());
        consultar("/produtos/1")
                .andExpect(jsonPath("$.quantidade").value(150.0))
                .andExpect(jsonPath("$.estoqueBaixo").value(true)); // atingiu o mínimo

        movimentar(1, "SAIDA", "30").andExpect(status().isCreated());
        consultar("/produtos/1")
                .andExpect(jsonPath("$.quantidade").value(120.0))
                .andExpect(jsonPath("$.unidade").value("UN"))
                .andExpect(jsonPath("$.situacao").value("ESTOQUE_BAIXO"));

        consultar("/movimentacoes").andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].tipo").value("SAIDA"));
        consultar("/movimentacoes?tipo=ENTRADA").andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void aceitaQuantidadesDecimais() throws Exception {
        cadastrar("P-1", "10.5", "2").andExpect(status().isCreated());
        movimentar(1, "SAIDA", "0.25").andExpect(status().isCreated());
        consultar("/produtos/1").andExpect(jsonPath("$.quantidade").value(10.25));
    }

    @Test
    void naoPermiteSaidaMaiorQueOEstoque() throws Exception {
        cadastrar("P-1", "10", "5").andExpect(status().isCreated());
        movimentar(1, "SAIDA", "11")
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").exists());
        consultar("/produtos/1").andExpect(jsonPath("$.quantidade").value(10.0));
        consultar("/movimentacoes").andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void validaDadosDeEntrada() throws Exception {
        cadastrar("P-1", "0", "5").andExpect(status().isCreated());
        cadastrar("p-1", "0", "5").andExpect(status().isUnprocessableEntity()); // código duplicado
        cadastrar("", "0", "-1").andExpect(status().isBadRequest());
        movimentar(1, "ENTRADA", "0").andExpect(status().isBadRequest());
        movimentar(99, "ENTRADA", "1").andExpect(status().isNotFound());
    }

    @Test
    void naoExcluiProdutoComMovimentacoes() throws Exception {
        cadastrar("P-1", "10", "5").andExpect(status().isCreated());
        cadastrar("P-2", "10", "5").andExpect(status().isCreated());
        movimentar(1, "ENTRADA", "1").andExpect(status().isCreated());
        mvc.perform(com(admin, delete("/produtos/1"))).andExpect(status().isUnprocessableEntity());
        mvc.perform(com(admin, delete("/produtos/2"))).andExpect(status().isNoContent());
    }
}
