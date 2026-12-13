package br.com.amxcase.estoque.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VariacaoRequest(
        @NotNull Long produtoId,
        @NotBlank String sku,
        String modeloCelular,
        String cor,
        String armazenamento,
        String imei,
        @NotNull @Min(0) Integer estoqueInicial,
        @NotNull @Min(0) Integer estoqueMinimo
) {
}
