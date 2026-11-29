package br.com.inventech.estoque.seguranca;

import br.com.inventech.estoque.service.AutenticacaoService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Lê o cabeçalho "Authorization: Bearer <token>" de cada requisição. Se o token for de uma sessão
 * válida e o usuário estiver ativo, a requisição passa a ser desse usuário, com o perfil dele.
 * Sem token válido, a requisição segue anônima e o SegurancaConfig responde 401 nas rotas protegidas.
 */
public class FiltroToken extends OncePerRequestFilter {

    private static final String PREFIXO = "Bearer ";

    private final AutenticacaoService autenticacao;

    public FiltroToken(AutenticacaoService autenticacao) {
        this.autenticacao = autenticacao;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requisicao, HttpServletResponse resposta, FilterChain cadeia)
            throws ServletException, IOException {
        String cabecalho = requisicao.getHeader(HttpHeaders.AUTHORIZATION);
        if (cabecalho != null && cabecalho.startsWith(PREFIXO)) {
            autenticacao.usuarioDoToken(cabecalho.substring(PREFIXO.length()).trim()).ifPresent(usuario -> {
                var autenticado = new UsernamePasswordAuthenticationToken(usuario, null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + usuario.perfil().name())));
                SecurityContext contexto = SecurityContextHolder.createEmptyContext();
                contexto.setAuthentication(autenticado);
                SecurityContextHolder.setContext(contexto);
            });
        }
        cadeia.doFilter(requisicao, resposta);
    }
}
