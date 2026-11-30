package br.com.inventech.estoque;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Alertas de estoque (RF07): classificação e atualização conforme as movimentações. */
class AlertaTest extends TesteDeApi {

    private long cadastrar(String codigo, int quantidade, int minimo) throws Exception {
        String criado = mvc.perform(com(admin, post("/produtos")).contentType(MediaType.APPLICATION_JSON).content("""
                        {"codigo":"%s","nome":"Pastilha %s","quantidadeInicial":%d,"estoqueMinimo":%d}"""
                        .formatted(codigo, codigo, quantidade, minimo)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return numero(criado, "$.id");
    }

    private void movimentar(long produtoId, String tipo, int quantidade) throws Exception {
        mvc.perform(com(operador, post("/movimentacoes")).contentType(MediaType.APPLICATION_JSON).content("""
                        {"produtoId":%d,"tipo":"%s","quantidade":%d}""".formatted(produtoId, tipo, quantidade)))
                .andExpect(status().isCreated());
    }

    /** Mínimo 10 com proporção 0,5: de 6 a 10 é baixo, até 5 é crítico e 0 é zerado. */
    @Test
    void classificaPelaProporcaoDoMinimo() throws Exception {
        cadastrar("NORMAL", 11, 10);
        cadastrar("BAIXO-10", 10, 10);
        cadastrar("BAIXO-6", 6, 10);
        cadastrar("CRITICO-5", 5, 10);
        cadastrar("ZERADO", 0, 10);

        mvc.perform(com(operador, get("/alertas")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proporcaoCritica").value(0.5))
                .andExpect(jsonPath("$.produtos.length()").value(4)) // o normal não aparece
                .andExpect(jsonPath("$.produtos[0].codigo").value("ZERADO"))
                .andExpect(jsonPath("$.produtos[0].nivelEstoque").value("ZERADO"))
                .andExpect(jsonPath("$.produtos[1].codigo").value("CRITICO-5"))
                .andExpect(jsonPath("$.produtos[1].nivelEstoque").value("CRITICO"))
                .andExpect(jsonPath("$.produtos[2].nivelEstoque").value("BAIXO"))
                .andExpect(jsonPath("$.produtos[3].nivelEstoque").value("BAIXO"));
    }

    @Test
    void alertaAcompanhaAsMovimentacoes() throws Exception {
        long id = cadastrar("P-1", 20, 10);
        mvc.perform(com(admin, get("/alertas"))).andExpect(jsonPath("$.produtos.length()").value(0));

        movimentar(id, "SAIDA", 16); // sobram 4: crítico
        mvc.perform(com(admin, get("/alertas")))
                .andExpect(jsonPath("$.produtos.length()").value(1))
                .andExpect(jsonPath("$.produtos[0].nivelEstoque").value("CRITICO"));

        movimentar(id, "ENTRADA", 30); // 34: volta ao normal e sai dos alertas
        mvc.perform(com(admin, get("/alertas"))).andExpect(jsonPath("$.produtos.length()").value(0));
        mvc.perform(com(admin, get("/produtos/" + id))).andExpect(jsonPath("$.nivelEstoque").value("NORMAL"));
    }
}
