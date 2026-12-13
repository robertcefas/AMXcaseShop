package br.com.amxcase.estoque.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record VariacaoAtualizacaoRequest(
        String modeloCelular,
        String cor,
        String armazenamento,
        String imei,
        @NotNull @Min(0) Integer estoqueMinimo,
        Boolean ativo
) {
}
