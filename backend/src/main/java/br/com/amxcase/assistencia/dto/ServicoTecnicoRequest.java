package br.com.amxcase.assistencia.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public record ServicoTecnicoRequest(
        @NotBlank String nome,
        String descricao,
        @DecimalMin("0.00") BigDecimal precoEstimado,
        String prazoEstimado
) {
}
