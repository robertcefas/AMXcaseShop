package br.com.amxcase.assistencia.dto;

import jakarta.validation.constraints.NotBlank;

public record SolicitacaoRequest(
        Long servicoId,
        @NotBlank String nomeCliente,
        @NotBlank String telefone,
        @NotBlank String modeloAparelho,
        @NotBlank String descricaoProblema
) {
}
