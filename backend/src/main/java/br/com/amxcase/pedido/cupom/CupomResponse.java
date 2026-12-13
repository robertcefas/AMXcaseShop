package br.com.amxcase.pedido.cupom;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CupomResponse(
        Long id,
        String codigo,
        BigDecimal percentualDesconto,
        BigDecimal valorMinimoPedido,
        LocalDateTime validoAte,
        boolean ativo
) {
}
