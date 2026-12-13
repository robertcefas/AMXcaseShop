package br.com.amxcase.catalogo.produto;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByAtivoTrue();

    List<Produto> findByAtivoTrueAndEmPromocaoTrue();
}
