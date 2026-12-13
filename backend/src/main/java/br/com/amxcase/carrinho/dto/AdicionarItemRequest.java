package br.com.amxcase.carrinho.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record AdicionarItemRequest(
        @NotNull Long variacaoProdutoId,
        @NotNull @Min(1) Integer quantidade
) {
}
