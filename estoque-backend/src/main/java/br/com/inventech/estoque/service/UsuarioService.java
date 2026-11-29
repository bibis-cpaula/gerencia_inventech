package br.com.inventech.estoque.service;

import br.com.inventech.estoque.dto.NovoUsuarioRequest;
import br.com.inventech.estoque.dto.SenhaRequest;
import br.com.inventech.estoque.dto.UsuarioRequest;
import br.com.inventech.estoque.dto.UsuarioResponse;
import br.com.inventech.estoque.exception.RecursoNaoEncontradoException;
import br.com.inventech.estoque.exception.RegraNegocioException;
import br.com.inventech.estoque.model.Perfil;
import br.com.inventech.estoque.model.Usuario;
import br.com.inventech.estoque.repository.SessaoRepository;
import br.com.inventech.estoque.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/** Gerenciamento de usuários (só administradores chegam aqui, ver SegurancaConfig). */
@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final SessaoRepository sessaoRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, SessaoRepository sessaoRepository,
                          PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.sessaoRepository = sessaoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAllByOrderByNomeAsc().stream().map(UsuarioResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse buscarPorId(Long id) {
        return UsuarioResponse.de(obter(id));
    }

    @Transactional
    public UsuarioResponse cadastrar(NovoUsuarioRequest dados) {
        String email = dados.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new RegraNegocioException("Já existe um usuário com o e-mail " + email);
        }
        Usuario usuario = new Usuario();
        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(dados.senha()));
        usuario.setPerfil(dados.perfil());
        usuario.setAtivo(dados.ativo() == null || dados.ativo());
        usuario.setCriadoEm(LocalDateTime.now());
        return UsuarioResponse.de(usuarioRepository.save(usuario));
    }

    /**
     * Edita nome, e-mail, perfil e situação. O sistema nunca fica sem administrador ativo,
     * e desativar um usuário encerra na hora os logins abertos dele.
     */
    @Transactional
    public UsuarioResponse editar(Long id, UsuarioRequest dados) {
        Usuario usuario = obter(id);
        String email = dados.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new RegraNegocioException("Já existe outro usuário com o e-mail " + email);
        }
        boolean ativo = dados.ativo();
        boolean deixaDeSerAdministrador = usuario.isAtivo() && usuario.getPerfil() == Perfil.ADMINISTRADOR
                && (!ativo || dados.perfil() != Perfil.ADMINISTRADOR);
        if (deixaDeSerAdministrador && usuarioRepository.countByPerfilAndAtivoTrue(Perfil.ADMINISTRADOR) <= 1) {
            throw new RegraNegocioException("O sistema precisa de pelo menos um administrador ativo");
        }
        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setPerfil(dados.perfil());
        usuario.setAtivo(ativo);
        if (!ativo) {
            sessaoRepository.apagarDoUsuario(id);
        }
        return UsuarioResponse.de(usuario);
    }

    /** O administrador define uma nova senha; quem estava logado com a antiga precisa entrar de novo. */
    @Transactional
    public void redefinirSenha(Long id, SenhaRequest dados) {
        Usuario usuario = obter(id);
        usuario.setSenhaHash(passwordEncoder.encode(dados.senha()));
        sessaoRepository.apagarDoUsuario(id);
    }

    private Usuario obter(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado"));
    }
}
