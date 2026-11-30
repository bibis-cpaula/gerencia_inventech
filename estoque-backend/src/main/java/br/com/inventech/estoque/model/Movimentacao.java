package br.com.inventech.estoque.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Tabela "movimentacao". Cada movimentação pertence a um único produto.
 * RF08 — o histórico é imutável: a API não oferece edição nem exclusão de movimentações.
 * Um registro errado é corrigido por estorno: uma nova movimentação contrária, ligada à original.
 */
@Entity
@Table(name = "movimentacao")
public class Movimentacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "produto_id", nullable = false)
    private Produto produto;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TipoMovimentacao tipo;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal quantidade;

    @Column(nullable = false)
    private LocalDateTime data;

    /** Responsável: o usuário logado que registrou. Só é nulo em registros de antes do login existir. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(length = 500)
    private String observacao;

    /** Preenchido quando esta movimentação é o estorno de outra (cada uma só pode ser estornada uma vez). */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "estorno_de_id", unique = true)
    private Movimentacao estornoDe;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Produto getProduto() { return produto; }
    public void setProduto(Produto produto) { this.produto = produto; }

    public TipoMovimentacao getTipo() { return tipo; }
    public void setTipo(TipoMovimentacao tipo) { this.tipo = tipo; }

    public BigDecimal getQuantidade() { return quantidade; }
    public void setQuantidade(BigDecimal quantidade) { this.quantidade = quantidade; }

    public LocalDateTime getData() { return data; }
    public void setData(LocalDateTime data) { this.data = data; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public String getObservacao() { return observacao; }
    public void setObservacao(String observacao) { this.observacao = observacao; }

    public Movimentacao getEstornoDe() { return estornoDe; }
    public void setEstornoDe(Movimentacao estornoDe) { this.estornoDe = estornoDe; }
}
