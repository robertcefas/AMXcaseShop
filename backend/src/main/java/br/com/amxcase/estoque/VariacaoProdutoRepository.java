package br.com.amxcase.estoque;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface VariacaoProdutoRepository extends JpaRepository<VariacaoProduto, Long> {

    Optional<VariacaoProduto> findBySku(String sku);

    boolean existsBySku(String sku);

    boolean existsByImei(String imei);

    List<VariacaoProduto> findByProdutoIdAndAtivoTrue(Long produtoId);

    List<VariacaoProduto> findByProdutoIdInAndAtivoTrue(List<Long> produtoIds);

    @Query("SELECT v FROM VariacaoProduto v JOIN FETCH v.produto p " +
            "WHERE (:produtoId IS NULL OR p.id = :produtoId) " +
            "ORDER BY p.nome ASC, v.sku ASC")
    List<VariacaoProduto> buscarComProduto(@Param("produtoId") Long produtoId);

    @Query("SELECT v FROM VariacaoProduto v JOIN FETCH v.produto p " +
            "WHERE v.ativo = true AND v.quantidadeEstoque <= v.estoqueMinimo " +
            "ORDER BY v.quantidadeEstoque ASC, p.nome ASC")
    List<VariacaoProduto> findComEstoqueBaixo();
}
