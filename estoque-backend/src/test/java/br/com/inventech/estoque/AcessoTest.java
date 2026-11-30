package br.com.inventech.estoque;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Login, perfis (administrador e operador) e gerenciamento de usuários. */
class AcessoTest extends TesteDeApi {

    private static final MediaType JSON = MediaType.APPLICATION_JSON;

    private ResultActions login(String email, String senha) throws Exception {
        return mvc.perform(post("/auth/login").contentType(JSON).content("""
                {"email":"%s","senha":"%s"}""".formatted(email, senha)));
    }

    private ResultActions editarUsuario(long id, String nome, String email, String perfil, boolean ativo)
            throws Exception {
        return mvc.perform(com(admin, put("/usuarios/" + id)).contentType(JSON).content("""
                {"nome":"%s","email":"%s","perfil":"%s","ativo":%s}""".formatted(nome, email, perfil, ativo)));
    }

    @Test
    void semLoginRecebe401() throws Exception {
        mvc.perform(get("/produtos"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensagem").value("Faça login para continuar"));
        mvc.perform(get("/produtos").header("Authorization", "Bearer token-inventado"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginDevolveOUsuarioSemASenha() throws Exception {
        login("ADMIN@teste.com", SENHA) // e-mail sem diferenciar maiúsculas
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.usuario.nome").value("Ana Administradora"))
                .andExpect(jsonPath("$.usuario.perfil").value("ADMINISTRADOR"))
                .andExpect(jsonPath("$.usuario.senha").doesNotExist())
                .andExpect(jsonPath("$.usuario.senhaHash").doesNotExist());
        mvc.perform(com(operador, get("/auth/eu")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("operador@teste.com"));
    }

    @Test
    void naoEntraComSenhaErradaNemDesativado() throws Exception {
        login("admin@teste.com", "senha-errada")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensagem").value("E-mail ou senha inválidos"));
        login("ninguem@teste.com", SENHA).andExpect(status().isUnauthorized());

        editarUsuario(idDoUsuario("operador@teste.com"), "Otávio Operador", "operador@teste.com", "OPERADOR", false)
                .andExpect(status().isOk());
        login("operador@teste.com", SENHA)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensagem").value(containsString("desativado")));
    }

    @Test
    void sairEncerraOLogin() throws Exception {
        mvc.perform(com(operador, post("/auth/logout"))).andExpect(status().isNoContent());
        mvc.perform(com(operador, get("/produtos"))).andExpect(status().isUnauthorized());
        mvc.perform(com(admin, get("/produtos"))).andExpect(status().isOk()); // o outro login continua
    }

    /** Tabela de permissões: o operador consulta e movimenta, mas não administra. */
    @Test
    void operadorNaoAcessaFuncoesDeAdministrador() throws Exception {
        String produto = """
                {"codigo":"P-1","nome":"Pastilha","quantidadeInicial":10,"estoqueMinimo":1}""";
        String criado = mvc.perform(com(admin, post("/produtos")).contentType(JSON).content(produto))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long produtoId = numero(criado, "$.id");

        mvc.perform(com(operador, get("/produtos"))).andExpect(status().isOk());
        mvc.perform(com(operador, get("/produtos/" + produtoId))).andExpect(status().isOk());
        mvc.perform(com(operador, get("/fornecedores"))).andExpect(status().isOk());
        mvc.perform(com(operador, get("/alertas"))).andExpect(status().isOk());
        mvc.perform(com(operador, get("/movimentacoes"))).andExpect(status().isOk());
        mvc.perform(com(operador, post("/movimentacoes")).contentType(JSON).content("""
                {"produtoId":%d,"tipo":"SAIDA","quantidade":1}""".formatted(produtoId)))
                .andExpect(status().isCreated());

        mvc.perform(com(operador, post("/produtos")).contentType(JSON).content(produto.replace("P-1", "P-2")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.mensagem").value("Seu perfil não tem permissão para esta operação"));
        mvc.perform(com(operador, put("/produtos/" + produtoId)).contentType(JSON).content(produto))
                .andExpect(status().isForbidden());
        mvc.perform(com(operador, delete("/produtos/" + produtoId))).andExpect(status().isForbidden());
        mvc.perform(com(operador, post("/fornecedores")).contentType(JSON).content("{\"nome\":\"Alfa\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(com(operador, get("/usuarios"))).andExpect(status().isForbidden());
    }

    @Test
    void administradorCadastraUsuarios() throws Exception {
        String nova = """
                {"nome":"Bruna Operadora","email":"Bruna@Teste.com","senha":"senha-inicial","perfil":"OPERADOR"}""";
        mvc.perform(com(admin, post("/usuarios")).contentType(JSON).content(nova))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("bruna@teste.com"))
                .andExpect(jsonPath("$.ativo").value(true))
                .andExpect(jsonPath("$.criadoEm").isNotEmpty())
                .andExpect(jsonPath("$.senha").doesNotExist());

        mvc.perform(com(admin, post("/usuarios")).contentType(JSON).content(nova))
                .andExpect(status().isUnprocessableEntity()); // e-mail repetido
        mvc.perform(com(admin, post("/usuarios")).contentType(JSON).content("""
                {"nome":"Carlos","email":"carlos@teste.com","senha":"123","perfil":"OPERADOR"}"""))
                .andExpect(status().isBadRequest()); // senha curta

        entrar("bruna@teste.com", "senha-inicial");
        mvc.perform(com(admin, get("/usuarios")))
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].senhaHash").doesNotExist());
    }

    @Test
    void sistemaNuncaFicaSemAdministrador() throws Exception {
        long anaId = idDoUsuario("admin@teste.com");
        editarUsuario(anaId, "Ana Administradora", "admin@teste.com", "OPERADOR", true)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("O sistema precisa de pelo menos um administrador ativo"));
        editarUsuario(anaId, "Ana Administradora", "admin@teste.com", "ADMINISTRADOR", false)
                .andExpect(status().isUnprocessableEntity());

        // Com outro administrador ativo, a Ana pode virar operadora
        editarUsuario(idDoUsuario("operador@teste.com"), "Otávio Operador", "operador@teste.com", "ADMINISTRADOR", true)
                .andExpect(status().isOk());
        editarUsuario(anaId, "Ana Administradora", "admin@teste.com", "OPERADOR", true)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.perfil").value("OPERADOR"));
        // O perfil novo vale na hora, sem precisar entrar de novo
        mvc.perform(com(admin, get("/usuarios"))).andExpect(status().isForbidden());
    }

    @Test
    void desativarEncerraOLoginNaHora() throws Exception {
        editarUsuario(idDoUsuario("operador@teste.com"), "Otávio Operador", "operador@teste.com", "OPERADOR", false)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(false));
        mvc.perform(com(operador, get("/produtos"))).andExpect(status().isUnauthorized());
    }

    @Test
    void redefinirSenhaTrocaASenhaEEncerraOLogin() throws Exception {
        long operadorId = idDoUsuario("operador@teste.com");
        mvc.perform(com(admin, put("/usuarios/" + operadorId + "/senha")).contentType(JSON)
                        .content("{\"senha\":\"nova-senha-123\"}"))
                .andExpect(status().isNoContent());
        mvc.perform(com(operador, get("/produtos"))).andExpect(status().isUnauthorized());
        login("operador@teste.com", SENHA).andExpect(status().isUnauthorized());
        entrar("operador@teste.com", "nova-senha-123");
    }
}
