package br.com.amxcase.carrinho;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CarrinhoRepository extends JpaRepository<Carrinho, Long> {

    Optional<Carrinho> findByClienteId(Long clienteId);

    Optional<Carrinho> findByTokenSessao(String tokenSessao);
}
