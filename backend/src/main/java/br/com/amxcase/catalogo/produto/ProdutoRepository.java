package br.com.amxcase.catalogo.produto;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    @Query("SELECT p FROM Produto p JOIN FETCH p.categoria c WHERE p.ativo = true AND c.ativa = true " +
            "AND (:categoria IS NULL OR LOWER(c.slug) = LOWER(:categoria)) " +
            "AND (:termo IS NULL OR LOWER(p.nome) LIKE LOWER(CONCAT('%', :termo, '%')) " +
            "OR LOWER(COALESCE(p.marca, '')) LIKE LOWER(CONCAT('%', :termo, '%')))")
    List<Produto> buscarAtivosComFiltros(
            @Param("categoria") String categoria,
            @Param("termo") String termo
    );

    @Query("SELECT p FROM Produto p JOIN FETCH p.categoria c WHERE p.ativo = true AND c.ativa = true AND p.emPromocao = true")
    List<Produto> findAtivosEmPromocao();

    boolean existsBySlug(String slug);
}
