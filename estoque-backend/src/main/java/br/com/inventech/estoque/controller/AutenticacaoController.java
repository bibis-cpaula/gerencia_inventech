package br.com.inventech.estoque.controller;

import br.com.inventech.estoque.dto.LoginRequest;
import br.com.inventech.estoque.dto.LoginResponse;
import br.com.inventech.estoque.dto.UsuarioResponse;
import br.com.inventech.estoque.seguranca.UsuarioLogado;
import br.com.inventech.estoque.service.AutenticacaoService;
import br.com.inventech.estoque.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@Tag(name = "Login", description = "Entrar, sair e consultar o usuário logado")
public class AutenticacaoController {

    private final AutenticacaoService autenticacaoService;
    private final UsuarioService usuarioService;

    public AutenticacaoController(AutenticacaoService autenticacaoService, UsuarioService usuarioService) {
        this.autenticacaoService = autenticacaoService;
        this.usuarioService = usuarioService;
    }

    @PostMapping("/login")
    @Operation(summary = "Entrar", description = "Devolve o token para usar no cabeçalho Authorization: Bearer <token>")
    public LoginResponse entrar(@RequestBody @Valid LoginRequest dados) {
        return autenticacaoService.entrar(dados);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Sair", description = "Encerra a sessão do token usado na requisição")
    public void sair(@Parameter(hidden = true) @RequestHeader(HttpHeaders.AUTHORIZATION) String cabecalho) {
        autenticacaoService.sair(cabecalho.replaceFirst("^Bearer ", "").trim());
    }

    @GetMapping("/eu")
    @Operation(summary = "Usuário logado")
    public UsuarioResponse eu(@Parameter(hidden = true) @AuthenticationPrincipal UsuarioLogado usuario) {
        return usuarioService.buscarPorId(usuario.id());
    }
}
