package br.com.inventech.estoque.controller;

import br.com.inventech.estoque.dto.ProdutoRequest;
import br.com.inventech.estoque.dto.ProdutoResponse;
import br.com.inventech.estoque.service.ProdutoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/produtos")
@Tag(name = "Produtos", description = "Cadastro e consulta de produtos")
public class ProdutoController {

    private final ProdutoService service;

    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar produtos", description = "Use ?busca=termo para filtrar por código, nome ou descrição")
    public List<ProdutoResponse> listar(@RequestParam(required = false) String busca) {
        return service.listar(busca);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar produto")
    public ProdutoResponse buscar(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastrar produto")
    public ProdutoResponse cadastrar(@RequestBody @Valid ProdutoRequest dados) {
        return service.cadastrar(dados);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Editar produto", description = "A quantidade não é alterada aqui, apenas por movimentações")
    public ProdutoResponse editar(@PathVariable Long id, @RequestBody @Valid ProdutoRequest dados) {
        return service.editar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Excluir produto", description = "Bloqueado se o produto possuir movimentações")
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}
