package br.com.inventech.estoque.repository;

import br.com.inventech.estoque.model.Produto;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    boolean existsByCodigoIgnoreCase(String codigo);

    boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);

    @EntityGraph(attributePaths = "fornecedor")
    List<Produto> findAllByOrderByNomeAsc();

    /** RF07 — base dos alertas: do menor saldo para o maior. */
    @EntityGraph(attributePaths = "fornecedor")
    List<Produto> findAllByOrderByQuantidadeAscNomeAsc();

    /** RF03 — busca por código ou descrição (e também pelo nome). */
    @Query("""
            select p from Produto p
            left join fetch p.fornecedor
            where lower(p.codigo) like lower(concat('%', :termo, '%'))
               or lower(p.nome) like lower(concat('%', :termo, '%'))
               or lower(p.descricao) like lower(concat('%', :termo, '%'))
            order by p.nome
            """)
    List<Produto> buscar(@Param("termo") String termo);

    /**
     * Busca o produto travando a linha até o fim da transação (SELECT ... FOR UPDATE).
     * Assim, duas saídas ao mesmo tempo não deixam o estoque negativo (RNF03).
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Produto p where p.id = :id")
    Optional<Produto> findByIdParaAtualizar(@Param("id") Long id);
}
