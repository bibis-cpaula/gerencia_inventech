package br.com.inventech.estoque.model;

import jakarta.persistence.*;

import java.math.BigDecimal;

/**
 * Tabela "produto" (ver database/estoque_db.sql).
 * A quantidade muda apenas por movimentações, exceto a quantidade inicial do cadastro.
 */
@Entity
@Table(name = "produto")
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String codigo;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(length = 2000)
    private String descricao;

    @Column(nullable = false, length = 10)
    private String unidade;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal quantidade;

    @Column(name = "estoque_minimo", nullable = false, precision = 10, scale = 2)
    private BigDecimal estoqueMinimo;

    /** Fabricante/fornecedor da pastilha (opcional), escolhido entre os fornecedores cadastrados. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fornecedor_id")
    private Fornecedor fornecedor;

    /**
     * RF07 — alerta quando a quantidade ATINGE ou fica ABAIXO do estoque mínimo.
     * Se quiserem alertar só quando ficar abaixo, troque "<= 0" por "< 0".
     */
    public boolean isEstoqueBaixo() {
        return quantidade.compareTo(estoqueMinimo) <= 0;
    }

    /**
     * RF07 — classificação dos alertas:
     * ZERADO quando não há nenhuma unidade; CRITICO quando a quantidade chega a "proporcaoCritica"
     * do mínimo (ex.: 0.5 = metade); BAIXO quando está no mínimo ou abaixo; senão NORMAL.
     */
    public NivelEstoque nivelEstoque(BigDecimal proporcaoCritica) {
        if (quantidade.signum() == 0) {
            return NivelEstoque.ZERADO;
        }
        if (!isEstoqueBaixo()) {
            return NivelEstoque.NORMAL;
        }
        BigDecimal limiteCritico = estoqueMinimo.multiply(proporcaoCritica);
        return quantidade.compareTo(limiteCritico) <= 0 ? NivelEstoque.CRITICO : NivelEstoque.BAIXO;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public String getUnidade() { return unidade; }
    public void setUnidade(String unidade) { this.unidade = unidade; }

    public BigDecimal getQuantidade() { return quantidade; }
    public void setQuantidade(BigDecimal quantidade) { this.quantidade = quantidade; }

    public BigDecimal getEstoqueMinimo() { return estoqueMinimo; }
    public void setEstoqueMinimo(BigDecimal estoqueMinimo) { this.estoqueMinimo = estoqueMinimo; }

    public Fornecedor getFornecedor() { return fornecedor; }
    public void setFornecedor(Fornecedor fornecedor) { this.fornecedor = fornecedor; }
}
