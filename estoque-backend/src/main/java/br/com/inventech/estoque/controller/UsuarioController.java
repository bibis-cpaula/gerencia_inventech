package br.com.inventech.estoque.controller;

import br.com.inventech.estoque.dto.NovoUsuarioRequest;
import br.com.inventech.estoque.dto.SenhaRequest;
import br.com.inventech.estoque.dto.UsuarioRequest;
import br.com.inventech.estoque.dto.UsuarioResponse;
import br.com.inventech.estoque.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/usuarios")
@Tag(name = "Usuários", description = "Gerenciamento de acessos (somente administrador)")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar usuários")
    public List<UsuarioResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar usuário")
    public UsuarioResponse buscar(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastrar usuário")
    public UsuarioResponse cadastrar(@RequestBody @Valid NovoUsuarioRequest dados) {
        return service.cadastrar(dados);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Editar usuário", description = "Nome, e-mail, perfil e situação (ativo/inativo)")
    public UsuarioResponse editar(@PathVariable Long id, @RequestBody @Valid UsuarioRequest dados) {
        return service.editar(id, dados);
    }

    @PutMapping("/{id}/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Redefinir senha", description = "Encerra os logins abertos do usuário")
    public void redefinirSenha(@PathVariable Long id, @RequestBody @Valid SenhaRequest dados) {
        service.redefinirSenha(id, dados);
    }
}
