package br.com.inventech.estoque;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Cadastro de fornecedores e a ligação com o cadastro de pastilhas. */
class FornecedorTest extends TesteDeApi {

    private static final MediaType JSON = MediaType.APPLICATION_JSON;

    private static final String ALFA = """
            {"nome":"Ferramentas Alfa","cnpj":"11.222.333/0001-81","email":"vendas@alfa.com","estado":"sc"}""";

    private ResultActions cadastrar(String json) throws Exception {
        return mvc.perform(com(admin, post("/fornecedores")).contentType(JSON).content(json));
    }

    @Test
    void cadastraComCnpjEEstadoPadronizados() throws Exception {
        cadastrar(ALFA)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cnpj").value("11222333000181"))
                .andExpect(jsonPath("$.estado").value("SC"))
                .andExpect(jsonPath("$.ativo").value(true));
        // CNPJ alfanumérico (exemplo oficial da Receita Federal)
        cadastrar("{\"nome\":\"Fornecedor Novo\",\"cnpj\":\"12.ABC.345/01DE-35\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cnpj").value("12ABC34501DE35"));
    }

    @Test
    void recusaDadosInvalidos() throws Exception {
        cadastrar("{\"nome\":\"  \"}").andExpect(status().isBadRequest());
        cadastrar("{\"nome\":\"Beta\",\"email\":\"sem-arroba\"}").andExpect(status().isBadRequest());
        cadastrar("{\"nome\":\"Beta\",\"cnpj\":\"11.222.333/0001-82\"}")
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value(containsString("CNPJ inválido")));
        cadastrar("{\"nome\":\"Beta\",\"cnpj\":\"11.111.111/1111-11\"}").andExpect(status().isUnprocessableEntity());
        cadastrar("{\"nome\":\"Beta\",\"estado\":\"XX\"}").andExpect(status().isUnprocessableEntity());
    }

    @Test
    void evitaDuplicados() throws Exception {
        cadastrar(ALFA).andExpect(status().isCreated());
        cadastrar("{\"nome\":\"FERRAMENTAS ALFA\"}").andExpect(status().isUnprocessableEntity());
        cadastrar("{\"nome\":\"Outro nome\",\"cnpj\":\"11222333000181\"}").andExpect(status().isUnprocessableEntity());
    }

    /** Desativado continua aparecendo nos produtos que já tinham ele, mas não pode ser escolhido de novo. */
    @Test
    void desativadoContinuaNoProdutoMasNaoPodeSerEscolhido() throws Exception {
        long fornecedorId = numero(cadastrar(ALFA).andReturn().getResponse().getContentAsString(), "$.id");
        String produto = """
                {"codigo":"%s","nome":"Pastilha","estoqueMinimo":1,"fornecedorId":%d}""";
        String criado = mvc.perform(com(admin, post("/produtos")).contentType(JSON)
                        .content(produto.formatted("P-1", fornecedorId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fornecedorNome").value("Ferramentas Alfa"))
                .andReturn().getResponse().getContentAsString();
        long produtoId = numero(criado, "$.id");

        mvc.perform(com(admin, put("/fornecedores/" + fornecedorId)).contentType(JSON)
                        .content(ALFA.replace("}", ",\"ativo\":false}")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(false));

        mvc.perform(com(admin, get("/produtos/" + produtoId)))
                .andExpect(jsonPath("$.fornecedorNome").value("Ferramentas Alfa"));
        mvc.perform(com(admin, put("/produtos/" + produtoId)).contentType(JSON)
                        .content(produto.formatted("P-1", fornecedorId)))
                .andExpect(status().isOk());
        mvc.perform(com(admin, post("/produtos")).contentType(JSON).content(produto.formatted("P-2", fornecedorId)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value(containsString("inativo")));
    }
}
