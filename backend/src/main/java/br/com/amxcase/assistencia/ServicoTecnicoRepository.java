package br.com.amxcase.assistencia;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServicoTecnicoRepository extends JpaRepository<ServicoTecnico, Long> {

    List<ServicoTecnico> findByAtivoTrueOrderByNomeAsc();
}
