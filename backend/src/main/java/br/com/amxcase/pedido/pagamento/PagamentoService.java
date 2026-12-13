package br.com.amxcase.pedido.pagamento;

import br.com.amxcase.shared.exception.BusinessException;
import org.springframework.stereotype.Service;
import java.util.Locale;
import java.util.Set;

@Service
public class PagamentoService {

    private static final Set<String> FORMAS_ACEITAS = Set.of("PIX", "CARTAO", "BOLETO");

    public String validarFormaPagamento(String formaPagamento) {
        if (formaPagamento == null || formaPagamento.isBlank()) {
            throw new BusinessException("Informe a forma de pagamento (PIX, CARTAO ou BOLETO)");
        }
        String normalizada = formaPagamento.trim().toUpperCase(Locale.ROOT);
        if (!FORMAS_ACEITAS.contains(normalizada)) {
            throw new BusinessException("Forma de pagamento inválida: " + formaPagamento);
        }
        return normalizada;
    }
}
