package br.com.amxcase.carrinho.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record AtualizarQuantidadeRequest(
        @NotNull @Min(0) Integer quantidade
) {
}
