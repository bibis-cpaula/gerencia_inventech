package br.com.inventech.estoque.repository;

import br.com.inventech.estoque.model.Movimentacao;
import br.com.inventech.estoque.model.TipoMovimentacao;
import br.com.inventech.estoque.model.Usuario;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface MovimentacaoRepository extends JpaRepository<Movimentacao, Long> {

    boolean existsByProdutoId(Long produtoId);

    long countByTipo(TipoMovimentacao tipo);

    long countByDataGreaterThanEqual(LocalDateTime inicio);

    boolean existsByEstornoDeId(Long movimentacaoId);

    Optional<Movimentacao> findByEstornoDeId(Long movimentacaoId);

    /**
     * Histórico com filtros (RF08). Filtro sem valor chega como null (produto, tipo e usuário),
     * como período aberto (datas extremas) ou como termo "%" (busca vazia).
     * A ordem e o limite de registros vêm em "pagina".
     */
    @Query("""
            select m from Movimentacao m
              join fetch m.produto p
              left join fetch p.fornecedor
              left join fetch m.usuario
            where (:produtoId is null or p.id = :produtoId)
              and (:tipo is null or m.tipo = :tipo)
              and (:usuarioId is null or m.usuario.id = :usuarioId)
              and m.data >= :inicio and m.data < :fim
              and (lower(p.codigo) like :termo or lower(p.nome) like :termo or lower(p.descricao) like :termo)
            """)
    List<Movimentacao> filtrar(@Param("produtoId") Long produtoId,
                               @Param("tipo") TipoMovimentacao tipo,
                               @Param("usuarioId") Long usuarioId,
                               @Param("inicio") LocalDateTime inicio,
                               @Param("fim") LocalDateTime fim,
                               @Param("termo") String termo,
                               Pageable pagina);

    /** Pares [id da movimentação original, id do estorno], para marcar no histórico o que já foi estornado. */
    @Query("select m.estornoDe.id, m.id from Movimentacao m where m.estornoDe is not null")
    List<Object[]> paresDeEstorno();

    /** Quem já registrou movimentações (opções do filtro "Responsável"). */
    @Query("select distinct u from Movimentacao m join m.usuario u order by u.nome")
    List<Usuario> responsaveis();
}
