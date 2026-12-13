package br.com.amxcase.estoque;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MovimentacaoEstoqueRepository extends JpaRepository<MovimentacaoEstoque, Long> {

    @Query("SELECT m FROM MovimentacaoEstoque m " +
            "JOIN FETCH m.variacaoProduto v " +
            "JOIN FETCH v.produto p " +
            "WHERE (:variacaoId IS NULL OR v.id = :variacaoId) " +
            "ORDER BY m.criadoEm DESC, m.id DESC")
    List<MovimentacaoEstoque> buscarHistorico(@Param("variacaoId") Long variacaoId);
}
