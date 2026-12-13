package br.com.amxcase.pedido.frete;

import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Service
public class FreteService {

    public BigDecimal calcular(String cep, String tipoFrete) {
        // TODO: integrar cálculo real Sedex / PAC / retirada na loja
        return switch (tipoFrete != null ? tipoFrete.toUpperCase() : "RETIRADA") {
            case "SEDEX" -> new BigDecimal("35.00");
            case "PAC" -> new BigDecimal("19.90");
            default -> BigDecimal.ZERO;
        };
    }
}
