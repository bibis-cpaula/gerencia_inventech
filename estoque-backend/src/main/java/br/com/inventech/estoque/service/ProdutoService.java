package br.com.inventech.estoque.service;

import br.com.inventech.estoque.dto.ProdutoRequest;
import br.com.inventech.estoque.dto.ProdutoResponse;
import br.com.inventech.estoque.exception.RecursoNaoEncontradoException;
import br.com.inventech.estoque.exception.RegraNegocioException;
import br.com.inventech.estoque.model.Fornecedor;
import br.com.inventech.estoque.model.Produto;
import br.com.inventech.estoque.repository.FornecedorRepository;
import br.com.inventech.estoque.repository.MovimentacaoRepository;
import br.com.inventech.estoque.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final MovimentacaoRepository movimentacaoRepository;
    private final FornecedorRepository fornecedorRepository;
    private final ClassificacaoEstoque classificacao;

    public ProdutoService(ProdutoRepository produtoRepository, MovimentacaoRepository movimentacaoRepository,
                          FornecedorRepository fornecedorRepository, ClassificacaoEstoque classificacao) {
        this.produtoRepository = produtoRepository;
        this.movimentacaoRepository = movimentacaoRepository;
        this.fornecedorRepository = fornecedorRepository;
        this.classificacao = classificacao;
    }

    /** Lista todos os produtos, ou filtra por código/nome/descrição quando há busca (RF03). */
    @Transactional(readOnly = true)
    public List<ProdutoResponse> listar(String busca) {
        List<Produto> produtos = (busca == null || busca.isBlank())
                ? produtoRepository.findAllByOrderByNomeAsc()
                : produtoRepository.buscar(busca.trim());
        return produtos.stream().map(this::resposta).toList();
    }

    @Transactional(readOnly = true)
    public ProdutoResponse buscarPorId(Long id) {
        return resposta(obter(id));
    }

    /** RF01 — cadastro. */
    @Transactional
    public ProdutoResponse cadastrar(ProdutoRequest dados) {
        String codigo = dados.codigo().trim();
        if (produtoRepository.existsByCodigoIgnoreCase(codigo)) {
            throw new RegraNegocioException("Já existe um produto com o código " + codigo);
        }
        Produto produto = new Produto();
        preencher(produto, dados);
        produto.setQuantidade(dados.quantidadeInicial() == null ? BigDecimal.ZERO : dados.quantidadeInicial());
        return resposta(produtoRepository.save(produto));
    }

    /** RF01/RF06 — edição dos dados e do estoque mínimo. A quantidade não muda aqui. */
    @Transactional
    public ProdutoResponse editar(Long id, ProdutoRequest dados) {
        Produto produto = obter(id);
        String codigo = dados.codigo().trim();
        if (produtoRepository.existsByCodigoIgnoreCaseAndIdNot(codigo, id)) {
            throw new RegraNegocioException("Já existe outro produto com o código " + codigo);
        }
        preencher(produto, dados);
        return resposta(produto);
    }

    /** RF01 — exclusão, bloqueada se o produto tiver movimentações (ON DELETE RESTRICT no banco). */
    @Transactional
    public void excluir(Long id) {
        Produto produto = obter(id);
        if (movimentacaoRepository.existsByProdutoId(id)) {
            throw new RegraNegocioException(
                    "Este produto não pode ser excluído porque possui movimentações no histórico");
        }
        produtoRepository.delete(produto);
    }

    private Produto obter(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado"));
    }

    private ProdutoResponse resposta(Produto produto) {
        return ProdutoResponse.de(produto, classificacao.classificar(produto));
    }

    private void preencher(Produto produto, ProdutoRequest dados) {
        produto.setCodigo(dados.codigo().trim());
        produto.setNome(dados.nome().trim());
        String descricao = dados.descricao() == null ? "" : dados.descricao().trim();
        produto.setDescricao(descricao.isEmpty() ? null : descricao);
        String unidade = dados.unidade() == null ? "" : dados.unidade().trim().toUpperCase();
        produto.setUnidade(unidade.isEmpty() ? "UN" : unidade);
        produto.setEstoqueMinimo(dados.estoqueMinimo());
        produto.setFornecedor(fornecedorEscolhido(produto, dados.fornecedorId()));
    }

    /** Só dá para escolher um fornecedor ativo; o que já estava no produto continua mesmo se for desativado. */
    private Fornecedor fornecedorEscolhido(Produto produto, Long fornecedorId) {
        if (fornecedorId == null) {
            return null;
        }
        Fornecedor atual = produto.getFornecedor();
        if (atual != null && atual.getId().equals(fornecedorId)) {
            return atual;
        }
        Fornecedor fornecedor = fornecedorRepository.findById(fornecedorId)
                .orElseThrow(() -> new RegraNegocioException("Fornecedor não encontrado"));
        if (!fornecedor.isAtivo()) {
            throw new RegraNegocioException("O fornecedor " + fornecedor.getNome() + " está inativo");
        }
        return fornecedor;
    }
}
