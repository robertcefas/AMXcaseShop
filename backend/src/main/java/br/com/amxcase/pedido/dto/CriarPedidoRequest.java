package br.com.amxcase.pedido.dto;

import jakarta.validation.constraints.NotBlank;

public record CriarPedidoRequest(
        @NotBlank String tipoFrete,
        Long enderecoId,
        @NotBlank String formaPagamento
) {
}
