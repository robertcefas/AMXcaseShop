package br.com.amxcase.cliente;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EnderecoRepository extends JpaRepository<Endereco, Long> {

    List<Endereco> findByClienteIdOrderByPrincipalDescIdAsc(Long clienteId);

    Optional<Endereco> findByIdAndClienteId(Long id, Long clienteId);
}
