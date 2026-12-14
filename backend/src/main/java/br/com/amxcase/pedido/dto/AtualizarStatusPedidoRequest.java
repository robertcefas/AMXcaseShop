package br.com.amxcase.pedido.dto;

import br.com.amxcase.pedido.StatusPedido;
import jakarta.validation.constraints.NotNull;

public record AtualizarStatusPedidoRequest(@NotNull StatusPedido status) {
}
