package br.com.inventech.estoque.service;

import br.com.inventech.estoque.dto.EstornoRequest;
import br.com.inventech.estoque.dto.FiltroMovimentacoes;
import br.com.inventech.estoque.dto.MovimentacaoRequest;
import br.com.inventech.estoque.dto.MovimentacaoResponse;
import br.com.inventech.estoque.dto.MovimentacaoResumo;
import br.com.inventech.estoque.dto.ResponsavelResponse;
import br.com.inventech.estoque.exception.RecursoNaoEncontradoException;
import br.com.inventech.estoque.exception.RegraNegocioException;
import br.com.inventech.estoque.model.Movimentacao;
import br.com.inventech.estoque.model.Produto;
import br.com.inventech.estoque.model.TipoMovimentacao;
import br.com.inventech.estoque.repository.MovimentacaoRepository;
import br.com.inventech.estoque.repository.ProdutoRepository;
import br.com.inventech.estoque.repository.UsuarioRepository;
import br.com.inventech.estoque.seguranca.UsuarioLogado;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MovimentacaoService {

    /** Maior valor que cabe em DECIMAL(10,2). */
    private static final BigDecimal LIMITE = new BigDecimal("99999999.99");

    /** Período "aberto", usado quando o filtro de data não é informado. */
    private static final LocalDateTime INICIO_DOS_REGISTROS = LocalDateTime.of(1900, 1, 1, 0, 0);
    private static final LocalDateTime FIM_DOS_REGISTROS = LocalDateTime.of(9999, 12, 31, 0, 0);

    private final MovimentacaoRepository movimentacaoRepository;
    private final ProdutoRepository produtoRepository;
    private final UsuarioRepository usuarioRepository;

    public MovimentacaoService(MovimentacaoRepository movimentacaoRepository, ProdutoRepository produtoRepository,
                               UsuarioRepository usuarioRepository) {
        this.movimentacaoRepository = movimentacaoRepository;
        this.produtoRepository = produtoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    /**
     * RF04/RF05 — registra uma entrada ou saída e atualiza o saldo na hora.
     * O saldo e o histórico são gravados na mesma transação: ou os dois são salvos, ou nenhum (RNF03).
     * O responsável é sempre o usuário logado, e a data/hora é a do servidor.
     */
    @Transactional
    public MovimentacaoResponse registrar(MovimentacaoRequest dados, UsuarioLogado responsavel) {
        Produto produto = produtoRepository.findByIdParaAtualizar(dados.produtoId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado"));
        aplicarNoSaldo(produto, dados.tipo(), dados.quantidade());
        Movimentacao mov = novaMovimentacao(produto, dados.tipo(), dados.quantidade(), responsavel,
                dados.observacao());
        return MovimentacaoResponse.de(movimentacaoRepository.save(mov), null);
    }

    /**
     * RF08 — correção controlada. Em vez de editar ou apagar, registra a movimentação contrária
     * (a entrada vira saída e vice-versa), ligada à original, que continua intacta no histórico.
     */
    @Transactional
    public MovimentacaoResponse estornar(Long id, EstornoRequest dados, UsuarioLogado responsavel) {
        Movimentacao original = movimentacaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Movimentação não encontrada"));
        if (original.getEstornoDe() != null) {
            throw new RegraNegocioException("Um estorno não pode ser estornado");
        }
        // Trava o produto antes de conferir: dois estornos ao mesmo tempo não passam juntos
        Produto produto = produtoRepository.findByIdParaAtualizar(original.getProduto().getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado"));
        if (movimentacaoRepository.existsByEstornoDeId(id)) {
            throw new RegraNegocioException("Esta movimentação já foi estornada");
        }
        TipoMovimentacao contrario = original.getTipo() == TipoMovimentacao.ENTRADA
                ? TipoMovimentacao.SAIDA
                : TipoMovimentacao.ENTRADA;
        aplicarNoSaldo(produto, contrario, original.getQuantidade());
        Movimentacao estorno = novaMovimentacao(produto, contrario, original.getQuantidade(), responsavel,
                dados.motivo());
        estorno.setEstornoDe(original);
        return MovimentacaoResponse.de(movimentacaoRepository.save(estorno), null);
    }

    /** RF08 — histórico com filtros opcionais, do mais recente para o mais antigo (ou o contrário). */
    @Transactional(readOnly = true)
    public List<MovimentacaoResponse> listar(FiltroMovimentacoes filtro) {
        LocalDateTime inicio = filtro.inicio() == null ? INICIO_DOS_REGISTROS : filtro.inicio().atStartOfDay();
        LocalDateTime fim = filtro.fim() == null ? FIM_DOS_REGISTROS : filtro.fim().plusDays(1).atStartOfDay();
        String busca = filtro.busca() == null ? "" : filtro.busca().trim().toLowerCase();
        Sort ordem = Sort.by("asc".equalsIgnoreCase(filtro.ordem()) ? Sort.Direction.ASC : Sort.Direction.DESC,
                "data", "id");
        Pageable pagina = filtro.limite() == null || filtro.limite() <= 0
                ? Pageable.unpaged(ordem)
                : PageRequest.of(0, filtro.limite(), ordem);

        Map<Long, Long> estornos = estornosPorMovimentacao();
        return movimentacaoRepository.filtrar(filtro.produtoId(), filtro.tipo(), filtro.usuarioId(),
                        inicio, fim, "%" + busca + "%", pagina).stream()
                .map(m -> MovimentacaoResponse.de(m, estornos.get(m.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public MovimentacaoResponse buscarPorId(Long id) {
        Movimentacao mov = movimentacaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Movimentação não encontrada"));
        Long estornadaPor = movimentacaoRepository.findByEstornoDeId(id).map(Movimentacao::getId).orElse(null);
        return MovimentacaoResponse.de(mov, estornadaPor);
    }

    /** Indicadores da tela de Movimentação de Estoque. */
    @Transactional(readOnly = true)
    public MovimentacaoResumo resumo() {
        return new MovimentacaoResumo(
                movimentacaoRepository.count(),
                movimentacaoRepository.countByTipo(TipoMovimentacao.ENTRADA),
                movimentacaoRepository.countByTipo(TipoMovimentacao.SAIDA),
                movimentacaoRepository.countByDataGreaterThanEqual(LocalDate.now().atStartOfDay()));
    }

    @Transactional(readOnly = true)
    public List<ResponsavelResponse> responsaveis() {
        return movimentacaoRepository.responsaveis().stream()
                .map(u -> new ResponsavelResponse(u.getId(), u.getNome()))
                .toList();
    }

    /** Soma (entrada) ou subtrai (saída) a quantidade do saldo. O estoque nunca fica negativo. */
    private void aplicarNoSaldo(Produto produto, TipoMovimentacao tipo, BigDecimal quantidade) {
        BigDecimal atual = produto.getQuantidade();
        BigDecimal novoSaldo;

        if (tipo == TipoMovimentacao.ENTRADA) {
            novoSaldo = atual.add(quantidade);
            if (novoSaldo.compareTo(LIMITE) > 0) {
                throw new RegraNegocioException("A quantidade em estoque ultrapassaria o limite permitido");
            }
        } else {
            // A quantidade em estoque nunca pode ficar negativa
            if (quantidade.compareTo(atual) > 0) {
                throw new RegraNegocioException(
                        "Estoque insuficiente: há " + atual.stripTrailingZeros().toPlainString() + " "
                                + produto.getUnidade() + " disponíveis e foi solicitada a saída de "
                                + quantidade.stripTrailingZeros().toPlainString());
            }
            novoSaldo = atual.subtract(quantidade);
        }
        produto.setQuantidade(novoSaldo);
    }

    private Movimentacao novaMovimentacao(Produto produto, TipoMovimentacao tipo, BigDecimal quantidade,
                                          UsuarioLogado responsavel, String observacao) {
        Movimentacao mov = new Movimentacao();
        mov.setProduto(produto);
        mov.setTipo(tipo);
        mov.setQuantidade(quantidade);
        mov.setData(LocalDateTime.now());
        mov.setUsuario(usuarioRepository.getReferenceById(responsavel.id()));
        String texto = observacao == null ? "" : observacao.trim();
        mov.setObservacao(texto.isEmpty() ? null : texto);
        return mov;
    }

    /** id da movimentação original → id do estorno dela. */
    private Map<Long, Long> estornosPorMovimentacao() {
        Map<Long, Long> estornos = new HashMap<>();
        for (Object[] par : movimentacaoRepository.paresDeEstorno()) {
            estornos.put((Long) par[0], (Long) par[1]);
        }
        return estornos;
    }
}
