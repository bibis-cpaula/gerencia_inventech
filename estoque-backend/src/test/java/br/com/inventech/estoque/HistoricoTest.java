package br.com.inventech.estoque;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.time.LocalDate;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Histórico e auditoria: responsável, filtros, indicadores e estorno das movimentações. */
class HistoricoTest extends TesteDeApi {

    private static final MediaType JSON = MediaType.APPLICATION_JSON;
    private static final String MOTIVO = "{\"motivo\":\"Quantidade digitada errada\"}";

    private long produtoId;

    @BeforeEach
    void cadastrarProduto() throws Exception {
        String criado = mvc.perform(com(admin, post("/produtos")).contentType(JSON).content("""
                        {"codigo":"CNMG-1","nome":"Pastilha CNMG","descricao":"Torneamento","quantidadeInicial":10,"estoqueMinimo":2}"""))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        produtoId = numero(criado, "$.id");
    }

    /** Registra e devolve o id da movimentação. */
    private long movimentar(String token, String tipo, int quantidade) throws Exception {
        String criada = mvc.perform(com(token, post("/movimentacoes")).contentType(JSON).content("""
                        {"produtoId":%d,"tipo":"%s","quantidade":%d}""".formatted(produtoId, tipo, quantidade)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return numero(criada, "$.id");
    }

    @Test
    void responsavelEhSempreOUsuarioLogado() throws Exception {
        // Mesmo mandando outro responsável no corpo, vale o usuário do login
        mvc.perform(com(operador, post("/movimentacoes")).contentType(JSON).content("""
                        {"produtoId":%d,"tipo":"SAIDA","quantidade":2,"observacao":"  Torno 3  ",
                         "usuarioId":1,"responsavel":"Ana Administradora"}""".formatted(produtoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.responsavel").value("Otávio Operador"))
                .andExpect(jsonPath("$.observacao").value("Torno 3"))
                .andExpect(jsonPath("$.data").isNotEmpty());
    }

    @Test
    void filtraPorResponsavelPeriodoEBusca() throws Exception {
        movimentar(admin, "ENTRADA", 5);
        movimentar(operador, "SAIDA", 3);
        String hoje = LocalDate.now().toString();

        mvc.perform(com(admin, get("/movimentacoes?usuarioId=" + idDoUsuario("operador@teste.com"))))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].tipo").value("SAIDA"));
        mvc.perform(com(admin, get("/movimentacoes?inicio=" + hoje + "&fim=" + hoje)))
                .andExpect(jsonPath("$.length()").value(2));
        mvc.perform(com(admin, get("/movimentacoes?fim=2000-01-01"))).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(com(admin, get("/movimentacoes?busca=torneam"))).andExpect(jsonPath("$.length()").value(2));
        mvc.perform(com(admin, get("/movimentacoes?busca=inexistente"))).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(com(admin, get("/movimentacoes?ordem=asc&limite=1")))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].tipo").value("ENTRADA"));
        mvc.perform(com(operador, get("/movimentacoes/responsaveis")))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].nome").value("Ana Administradora"));
    }

    @Test
    void indicadoresContamOsRegistros() throws Exception {
        movimentar(admin, "ENTRADA", 5);
        movimentar(admin, "ENTRADA", 1);
        movimentar(operador, "SAIDA", 3);

        mvc.perform(com(operador, get("/movimentacoes/resumo")))
                .andExpect(jsonPath("$.total").value(3))
                .andExpect(jsonPath("$.entradas").value(2))
                .andExpect(jsonPath("$.saidas").value(1))
                .andExpect(jsonPath("$.hoje").value(3));
    }

    /** O estorno corrige o saldo sem apagar nem alterar o registro original. */
    @Test
    void estornoPreservaOOriginal() throws Exception {
        long entradaId = movimentar(operador, "ENTRADA", 5); // saldo 15

        String estorno = mvc.perform(com(admin, post("/movimentacoes/" + entradaId + "/estorno"))
                        .contentType(JSON).content(MOTIVO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tipo").value("SAIDA"))
                .andExpect(jsonPath("$.quantidade").value(5.0))
                .andExpect(jsonPath("$.estornoDeId").value(entradaId))
                .andExpect(jsonPath("$.responsavel").value("Ana Administradora"))
                .andExpect(jsonPath("$.observacao").value("Quantidade digitada errada"))
                .andReturn().getResponse().getContentAsString();

        mvc.perform(com(admin, get("/produtos/" + produtoId))).andExpect(jsonPath("$.quantidade").value(10.0));
        mvc.perform(com(admin, get("/movimentacoes/" + entradaId)))
                .andExpect(jsonPath("$.tipo").value("ENTRADA"))
                .andExpect(jsonPath("$.quantidade").value(5.0))
                .andExpect(jsonPath("$.responsavel").value("Otávio Operador"))
                .andExpect(jsonPath("$.estornadaPorId").value(numero(estorno, "$.id")));
        mvc.perform(com(admin, get("/movimentacoes"))).andExpect(jsonPath("$.length()").value(2));

        mvc.perform(com(admin, post("/movimentacoes/" + entradaId + "/estorno")).contentType(JSON).content(MOTIVO))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Esta movimentação já foi estornada"));
        mvc.perform(com(admin, post("/movimentacoes/" + numero(estorno, "$.id") + "/estorno"))
                        .contentType(JSON).content(MOTIVO))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Um estorno não pode ser estornado"));
    }

    @Test
    void estornoTemRegras() throws Exception {
        long entradaId = movimentar(admin, "ENTRADA", 5); // saldo 15
        String url = "/movimentacoes/" + entradaId + "/estorno";

        mvc.perform(com(operador, post(url)).contentType(JSON).content(MOTIVO)).andExpect(status().isForbidden());
        mvc.perform(com(admin, post(url)).contentType(JSON).content("{\"motivo\":\" \"}"))
                .andExpect(status().isBadRequest());

        movimentar(admin, "SAIDA", 15); // saldo 0: não dá para desfazer a entrada
        mvc.perform(com(admin, post(url)).contentType(JSON).content(MOTIVO))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value(containsString("Estoque insuficiente")));

        // O histórico é imutável: não existe edição nem exclusão de movimentações
        mvc.perform(com(admin, put("/movimentacoes/" + entradaId)).contentType(JSON).content("{}"))
                .andExpect(status().isMethodNotAllowed());
        mvc.perform(com(admin, delete("/movimentacoes/" + entradaId))).andExpect(status().isMethodNotAllowed());
    }
}
