package br.com.amxcase.assistencia;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface SolicitacaoAtendimentoRepository extends JpaRepository<SolicitacaoAtendimento, Long> {

    @Query("SELECT s FROM SolicitacaoAtendimento s LEFT JOIN FETCH s.servico ORDER BY s.criadoEm DESC, s.id DESC")
    List<SolicitacaoAtendimento> listarTodasOrdenadas();
}
