package br.com.inventech.estoque.controller;

import br.com.inventech.estoque.dto.FornecedorRequest;
import br.com.inventech.estoque.dto.FornecedorResponse;
import br.com.inventech.estoque.service.FornecedorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/fornecedores")
@Tag(name = "Fornecedores", description = "Fabricantes e fornecedores das pastilhas")
public class FornecedorController {

    private final FornecedorService service;

    public FornecedorController(FornecedorService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar fornecedores", description = "Ativos e inativos, em ordem alfabética")
    public List<FornecedorResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar fornecedor")
    public FornecedorResponse buscar(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastrar fornecedor")
    public FornecedorResponse cadastrar(@RequestBody @Valid FornecedorRequest dados) {
        return service.cadastrar(dados);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Editar fornecedor", description = "Também ativa ou desativa (campo \"ativo\")")
    public FornecedorResponse editar(@PathVariable Long id, @RequestBody @Valid FornecedorRequest dados) {
        return service.editar(id, dados);
    }
}
