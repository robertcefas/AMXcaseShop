package br.com.amxcase.assistencia.dto;

import java.time.Instant;

public record SolicitacaoResponse(
        Long id,
        Long servicoId,
        String servicoNome,
        String nomeCliente,
        String telefone,
        String modeloAparelho,
        String descricaoProblema,
        String status,
        Instant criadoEm
) {
}
