package br.com.inventech.estoque.config;

import br.com.inventech.estoque.dto.NovoUsuarioRequest;
import br.com.inventech.estoque.model.Perfil;
import br.com.inventech.estoque.repository.UsuarioRepository;
import br.com.inventech.estoque.service.UsuarioService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Cria o primeiro administrador ao iniciar o backend, só se o banco ainda não tiver nenhum usuário.
 * Os dados vêm do .env (ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA). Os demais usuários são
 * cadastrados depois, pela tela de Usuários.
 */
@Component
public class AdministradorInicial implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdministradorInicial.class);

    private final UsuarioRepository usuarioRepository;
    private final UsuarioService usuarioService;
    private final String nome;
    private final String email;
    private final String senha;

    public AdministradorInicial(UsuarioRepository usuarioRepository, UsuarioService usuarioService,
                                @Value("${app.admin-inicial.nome:Administrador}") String nome,
                                @Value("${app.admin-inicial.email:}") String email,
                                @Value("${app.admin-inicial.senha:}") String senha) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioService = usuarioService;
        this.nome = nome;
        this.email = email;
        this.senha = senha;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (usuarioRepository.count() > 0) {
            return;
        }
        if (email.isBlank() || senha.isBlank()) {
            log.warn("Nenhum usuário cadastrado. Para criar o primeiro administrador, preencha ADMIN_EMAIL e "
                    + "ADMIN_SENHA no arquivo .env e reinicie o backend.");
            return;
        }
        if (senha.length() < 8) {
            log.error("ADMIN_SENHA precisa ter pelo menos 8 caracteres. O primeiro administrador não foi criado.");
            return;
        }
        String nomeDoAdministrador = nome.isBlank() ? "Administrador" : nome;
        usuarioService.cadastrar(new NovoUsuarioRequest(nomeDoAdministrador, email, senha, Perfil.ADMINISTRADOR, true));
        log.info("Primeiro administrador criado: {}", email);
    }
}
