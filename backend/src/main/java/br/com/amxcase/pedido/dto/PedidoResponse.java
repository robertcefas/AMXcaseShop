package br.com.amxcase.pedido.dto;

import br.com.amxcase.pedido.StatusPedido;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record PedidoResponse(
        Long id,
        StatusPedido status,
        String tipoFrete,
        BigDecimal valorFrete,
        BigDecimal valorDesconto,
        BigDecimal valorTotal,
        String formaPagamento,
        Instant criadoEm,
        List<ItemPedidoResponse> itens
) {
    public record ItemPedidoResponse(
            Long variacaoId,
            String sku,
            String nomeProduto,
            Integer quantidade,
            BigDecimal precoUnitario
    ) {
    }
}
