package br.com.amxcase.estoque;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface VariacaoProdutoRepository extends JpaRepository<VariacaoProduto, Long> {

    Optional<VariacaoProduto> findBySku(String sku);

    List<VariacaoProduto> findByProdutoId(Long produtoId);

    @Query("SELECT v FROM VariacaoProduto v WHERE v.ativo = true AND v.quantidadeEstoque <= v.estoqueMinimo")
    List<VariacaoProduto> findComEstoqueBaixo();
}
