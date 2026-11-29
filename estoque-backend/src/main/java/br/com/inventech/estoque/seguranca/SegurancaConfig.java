package br.com.inventech.estoque.seguranca;

import br.com.inventech.estoque.exception.ErroResponse;
import br.com.inventech.estoque.service.AutenticacaoService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.io.IOException;
import java.util.List;

/**
 * Login e permissões. O frontend só esconde botões; quem garante as regras é este arquivo.
 *
 * <pre>
 * Funcionalidade                                    Administrador  Operador
 * Consultar estoque, fornecedores e alertas               Sim         Sim
 * Registrar entradas e saídas, consultar o histórico      Sim         Sim
 * Cadastrar, editar e excluir pastilhas                   Sim         Não
 * Gerenciar fornecedores                                  Sim         Não
 * Estornar movimentações (correção do histórico)          Sim         Não
 * Gerenciar usuários                                      Sim         Não
 * </pre>
 */
@Configuration
public class SegurancaConfig {

    private static final String ADMINISTRADOR = "ADMINISTRADOR";

    @Bean
    public SecurityFilterChain filtroDeSeguranca(HttpSecurity http, AutenticacaoService autenticacao,
                                                 ObjectMapper objectMapper) throws Exception {
        http
                // Sem cookies: o token vai no cabeçalho, então não há risco de CSRF
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults()) // usa as origens do CorsConfig
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .headers(h -> h.frameOptions(f -> f.sameOrigin())) // console do H2 (perfil dev)
                .authorizeHttpRequests(regras -> regras
                        .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**",
                                "/h2-console/**", "/error").permitAll()
                        .requestMatchers("/usuarios/**").hasRole(ADMINISTRADOR)
                        .requestMatchers(HttpMethod.POST, "/movimentacoes/*/estorno").hasRole(ADMINISTRADOR)
                        .requestMatchers(HttpMethod.GET, "/produtos/**", "/fornecedores/**").authenticated()
                        .requestMatchers("/produtos/**", "/fornecedores/**").hasRole(ADMINISTRADOR)
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((requisicao, resposta, erro) -> responderErro(resposta, objectMapper,
                                HttpStatus.UNAUTHORIZED, "Faça login para continuar"))
                        .accessDeniedHandler((requisicao, resposta, erro) -> responderErro(resposta, objectMapper,
                                HttpStatus.FORBIDDEN, "Seu perfil não tem permissão para esta operação")))
                .addFilterBefore(new FiltroToken(autenticacao), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    /** Senhas guardadas com BCrypt (hash lento e com "sal": não dá para descobrir a senha pelo hash). */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** Erros 401/403 no mesmo formato JSON dos outros erros da API. */
    private static void responderErro(HttpServletResponse resposta, ObjectMapper objectMapper,
                                      HttpStatus status, String mensagem) throws IOException {
        resposta.setStatus(status.value());
        resposta.setContentType(MediaType.APPLICATION_JSON_VALUE);
        resposta.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(resposta.getOutputStream(), new ErroResponse(status.value(), mensagem, List.of()));
    }
}
