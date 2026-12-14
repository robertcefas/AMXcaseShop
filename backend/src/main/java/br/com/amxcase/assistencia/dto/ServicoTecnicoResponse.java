package br.com.amxcase.assistencia.dto;

import java.math.BigDecimal;

public record ServicoTecnicoResponse(
        Long id,
        String nome,
        String descricao,
        BigDecimal precoEstimado,
        String prazoEstimado,
        boolean ativo
) {
}
