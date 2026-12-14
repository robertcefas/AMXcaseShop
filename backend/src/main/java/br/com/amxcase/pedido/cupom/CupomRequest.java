package br.com.amxcase.pedido.cupom;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CupomRequest(
        @NotBlank String codigo,
        @NotNull @DecimalMin("1.00") @DecimalMax("90.00") BigDecimal percentualDesconto,
        @DecimalMin("0.00") BigDecimal valorMinimoPedido,
        LocalDateTime validoAte
) {
}
