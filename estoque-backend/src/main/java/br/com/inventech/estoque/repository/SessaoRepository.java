package br.com.inventech.estoque.repository;

import br.com.inventech.estoque.model.Sessao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface SessaoRepository extends JpaRepository<Sessao, Long> {

    /** Sessão ainda válida para o token, já com o usuário (uma consulta só por requisição). */
    @Query("select s from Sessao s join fetch s.usuario where s.tokenHash = :tokenHash and s.expiraEm > :agora")
    Optional<Sessao> findValida(@Param("tokenHash") String tokenHash, @Param("agora") LocalDateTime agora);

    @Modifying
    @Query("delete from Sessao s where s.tokenHash = :tokenHash")
    void apagarPorToken(@Param("tokenHash") String tokenHash);

    /** Encerra todos os logins de um usuário (ex.: ao desativá-lo ou trocar a senha). */
    @Modifying
    @Query("delete from Sessao s where s.usuario.id = :usuarioId")
    void apagarDoUsuario(@Param("usuarioId") Long usuarioId);

    @Modifying
    @Query("delete from Sessao s where s.expiraEm <= :agora")
    void apagarExpiradas(@Param("agora") LocalDateTime agora);
}
