package br.com.inventech.estoque;

import br.com.inventech.estoque.model.Perfil;
import br.com.inventech.estoque.model.Usuario;
import br.com.inventech.estoque.repository.UsuarioRepository;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Base dos testes que chamam a API, como o frontend faz. Cada teste começa com o banco vazio
 * (em memória, nunca o Supabase) e com um administrador e um operador já logados.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
abstract class TesteDeApi {

    static final String SENHA = "senha-de-teste";

    @Autowired
    MockMvc mvc;

    @Autowired
    UsuarioRepository usuarioRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    /** Tokens de login prontos para usar nas requisições. */
    String admin;
    String operador;

    @BeforeEach
    void entrarComoAdministradorEOperador() throws Exception {
        admin = criarUsuarioEEntrar("Ana Administradora", "admin@teste.com", Perfil.ADMINISTRADOR);
        operador = criarUsuarioEEntrar("Otávio Operador", "operador@teste.com", Perfil.OPERADOR);
    }

    String criarUsuarioEEntrar(String nome, String email, Perfil perfil) throws Exception {
        Usuario usuario = new Usuario();
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(SENHA));
        usuario.setPerfil(perfil);
        usuario.setCriadoEm(LocalDateTime.now());
        usuarioRepository.save(usuario);
        return entrar(email, SENHA);
    }

    String entrar(String email, String senha) throws Exception {
        String resposta = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
                        {"email":"%s","senha":"%s"}""".formatted(email, senha)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(resposta, "$.token");
    }

    long idDoUsuario(String email) {
        return usuarioRepository.findByEmailIgnoreCase(email).orElseThrow().getId();
    }

    /** Requisição com o token de login no cabeçalho, como o frontend envia. */
    static MockHttpServletRequestBuilder com(String token, MockHttpServletRequestBuilder requisicao) {
        return requisicao.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
    }

    /** Lê um número do JSON de resposta (ex.: o id do que acabou de ser criado). */
    static long numero(String json, String caminho) {
        return ((Number) JsonPath.read(json, caminho)).longValue();
    }
}
