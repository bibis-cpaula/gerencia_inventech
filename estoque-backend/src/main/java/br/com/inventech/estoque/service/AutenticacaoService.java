package br.com.inventech.estoque.service;

import br.com.inventech.estoque.dto.LoginRequest;
import br.com.inventech.estoque.dto.LoginResponse;
import br.com.inventech.estoque.dto.UsuarioResponse;
import br.com.inventech.estoque.exception.NaoAutorizadoException;
import br.com.inventech.estoque.model.Sessao;
import br.com.inventech.estoque.model.Usuario;
import br.com.inventech.estoque.repository.SessaoRepository;
import br.com.inventech.estoque.repository.UsuarioRepository;
import br.com.inventech.estoque.seguranca.UsuarioLogado;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

/** Login e logout. Cada login gera um token aleatório; o banco guarda só o hash dele. */
@Service
public class AutenticacaoService {

    private static final SecureRandom ALEATORIO = new SecureRandom();

    private final UsuarioRepository usuarioRepository;
    private final SessaoRepository sessaoRepository;
    private final PasswordEncoder passwordEncoder;
    private final long horasDeSessao;

    public AutenticacaoService(UsuarioRepository usuarioRepository, SessaoRepository sessaoRepository,
                               PasswordEncoder passwordEncoder,
                               @Value("${app.sessao.horas:12}") long horasDeSessao) {
        this.usuarioRepository = usuarioRepository;
        this.sessaoRepository = sessaoRepository;
        this.passwordEncoder = passwordEncoder;
        this.horasDeSessao = horasDeSessao;
    }

    /** Confere e-mail e senha e abre uma sessão. Usuário desativado não entra. */
    @Transactional
    public LoginResponse entrar(LoginRequest dados) {
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(dados.email().trim())
                .filter(u -> passwordEncoder.matches(dados.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new NaoAutorizadoException("E-mail ou senha inválidos"));
        if (!usuario.isAtivo()) {
            throw new NaoAutorizadoException("Usuário desativado. Procure um administrador do sistema.");
        }

        LocalDateTime agora = LocalDateTime.now();
        sessaoRepository.apagarExpiradas(agora);

        String token = novoToken();
        Sessao sessao = new Sessao();
        sessao.setUsuario(usuario);
        sessao.setTokenHash(hash(token));
        sessao.setCriadaEm(agora);
        sessao.setExpiraEm(agora.plusHours(horasDeSessao));
        sessaoRepository.save(sessao);
        return new LoginResponse(token, UsuarioResponse.de(usuario));
    }

    @Transactional
    public void sair(String token) {
        sessaoRepository.apagarPorToken(hash(token));
    }

    /** Usado pelo FiltroToken a cada requisição: sessão vencida ou usuário desativado não valem. */
    @Transactional(readOnly = true)
    public Optional<UsuarioLogado> usuarioDoToken(String token) {
        return sessaoRepository.findValida(hash(token), LocalDateTime.now())
                .map(Sessao::getUsuario)
                .filter(Usuario::isAtivo)
                .map(UsuarioLogado::de);
    }

    /** 32 bytes aleatórios: impossível de adivinhar. */
    private static String novoToken() {
        byte[] bytes = new byte[32];
        ALEATORIO.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String hash(String token) {
        try {
            byte[] resumo = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(resumo);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponível", e);
        }
    }
}
