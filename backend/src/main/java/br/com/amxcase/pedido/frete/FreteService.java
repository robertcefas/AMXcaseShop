package br.com.amxcase.pedido.frete;

import br.com.amxcase.shared.exception.BusinessException;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class FreteService {

    public record OpcaoFrete(String tipo, String descricao, int prazoDias, BigDecimal valor) {}

    public List<OpcaoFrete> listarOpcoes(String cep) {
        if (cep == null || cep.replaceAll("\\D", "").length() != 8) {
            throw new BusinessException("CEP inválido. Informe 8 dígitos.");
        }
        return List.of(
                new OpcaoFrete("RETIRADA", "Retirada na loja", 0, BigDecimal.ZERO),
                new OpcaoFrete("PAC", "Entrega PAC", 7, new BigDecimal("19.90")),
                new OpcaoFrete("SEDEX", "Entrega Sedex", 3, new BigDecimal("35.00"))
        );
    }

    public BigDecimal calcularValor(String tipoFrete) {
        if (tipoFrete == null || tipoFrete.isBlank()) {
            throw new BusinessException("Informe o tipo de frete (RETIRADA, PAC ou SEDEX)");
        }
        return switch (tipoFrete.trim().toUpperCase(Locale.ROOT)) {
            case "RETIRADA" -> BigDecimal.ZERO;
            case "PAC" -> new BigDecimal("19.90");
            case "SEDEX" -> new BigDecimal("35.00");
            default -> throw new BusinessException("Tipo de frete inválido: " + tipoFrete);
        };
    }
}
