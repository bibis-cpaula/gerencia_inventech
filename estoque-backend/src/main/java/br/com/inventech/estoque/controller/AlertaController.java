package br.com.inventech.estoque.controller;

import br.com.inventech.estoque.dto.AlertasResponse;
import br.com.inventech.estoque.service.AlertaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/alertas")
@Tag(name = "Alertas", description = "Produtos que precisam de reposição")
public class AlertaController {

    private final AlertaService service;

    public AlertaController(AlertaService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar alertas", description = "Produtos com estoque baixo, crítico ou zerado, do menor saldo para o maior")
    public AlertasResponse listar() {
        return service.listar();
    }
}
