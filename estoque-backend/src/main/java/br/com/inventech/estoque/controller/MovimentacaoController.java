package br.com.inventech.estoque.controller;

import br.com.inventech.estoque.dto.EstornoRequest;
import br.com.inventech.estoque.dto.FiltroMovimentacoes;
import br.com.inventech.estoque.dto.MovimentacaoRequest;
import br.com.inventech.estoque.dto.MovimentacaoResponse;
import br.com.inventech.estoque.dto.MovimentacaoResumo;
import br.com.inventech.estoque.dto.ResponsavelResponse;
import br.com.inventech.estoque.model.TipoMovimentacao;
import br.com.inventech.estoque.seguranca.UsuarioLogado;
import br.com.inventech.estoque.service.MovimentacaoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/movimentacoes")
@Tag(name = "Movimentações", description = "Entradas, saídas, histórico e estornos")
public class MovimentacaoController {

    private final MovimentacaoService service;

    public MovimentacaoController(MovimentacaoService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registrar entrada ou saída", description = "O responsável é o usuário logado")
    public MovimentacaoResponse registrar(@RequestBody @Valid MovimentacaoRequest dados,
                                          @Parameter(hidden = true) @AuthenticationPrincipal UsuarioLogado usuario) {
        return service.registrar(dados, usuario);
    }

    @GetMapping
    @Operation(summary = "Consultar histórico",
            description = "Filtros opcionais: produtoId, tipo, usuarioId, inicio e fim (AAAA-MM-DD), "
                    + "busca (código ou descrição), ordem (desc ou asc) e limite")
    public List<MovimentacaoResponse> listar(
            @RequestParam(required = false) Long produtoId,
            @RequestParam(required = false) TipoMovimentacao tipo,
            @RequestParam(required = false) Long usuarioId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
            @RequestParam(required = false) String busca,
            @RequestParam(defaultValue = "desc") String ordem,
            @RequestParam(required = false) Integer limite) {
        return service.listar(new FiltroMovimentacoes(produtoId, tipo, usuarioId, inicio, fim, busca, ordem, limite));
    }

    @GetMapping("/resumo")
    @Operation(summary = "Indicadores", description = "Total, entradas, saídas e movimentações de hoje")
    public MovimentacaoResumo resumo() {
        return service.resumo();
    }

    @GetMapping("/responsaveis")
    @Operation(summary = "Responsáveis", description = "Usuários que já registraram movimentações (para o filtro)")
    public List<ResponsavelResponse> responsaveis() {
        return service.responsaveis();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar movimentação")
    public MovimentacaoResponse buscar(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping("/{id}/estorno")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Estornar movimentação (somente administrador)",
            description = "Registra a movimentação contrária, ligada à original, que continua no histórico")
    public MovimentacaoResponse estornar(@PathVariable Long id, @RequestBody @Valid EstornoRequest dados,
                                         @Parameter(hidden = true) @AuthenticationPrincipal UsuarioLogado usuario) {
        return service.estornar(id, dados, usuario);
    }
}
