package br.com.amxcase.pedido.cupom;

import br.com.amxcase.shared.exception.BusinessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class CupomService {

    private final CupomRepository cupomRepository;

    public CupomService(CupomRepository cupomRepository) {
        this.cupomRepository = cupomRepository;
    }

    @Transactional(readOnly = true)
    public List<CupomResponse> listar() {
        return cupomRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CupomResponse criar(CupomRequest request) {
        String codigo = request.codigo().trim().toUpperCase(Locale.ROOT);
        if (cupomRepository.existsByCodigoIgnoreCase(codigo)) {
            throw new BusinessException("Já existe um cupom com o código " + codigo);
        }

        Cupom cupom = new Cupom();
        cupom.setCodigo(codigo);
        cupom.setPercentualDesconto(request.percentualDesconto());
        cupom.setValorMinimoPedido(request.valorMinimoPedido() != null ? request.valorMinimoPedido() : BigDecimal.ZERO);
        cupom.setValidoAte(request.validoAte());
        cupom.setAtivo(true);

        return toResponse(cupomRepository.save(cupom));
    }

    @Transactional(readOnly = true)
    public Cupom validarCupom(String codigo, BigDecimal subtotal) {
        Cupom cupom = cupomRepository.findByCodigoIgnoreCase(codigo.trim())
                .filter(Cupom::isAtivo)
                .orElseThrow(() -> new BusinessException("Cupom inválido ou inativo"));

        if (cupom.getValidoAte() != null && LocalDateTime.now().isAfter(cupom.getValidoAte())) {
            throw new BusinessException("Este cupom está expirado");
        }

        BigDecimal minimo = cupom.getValorMinimoPedido() != null ? cupom.getValorMinimoPedido() : BigDecimal.ZERO;
        if (subtotal.compareTo(minimo) < 0) {
            throw new BusinessException("Valor mínimo do pedido para este cupom é R$ " + minimo);
        }
        return cupom;
    }

    @Transactional(readOnly = true)
    public BigDecimal calcularDesconto(String codigo, BigDecimal subtotal) {
        if (codigo == null || codigo.isBlank() || subtotal.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        Cupom cupom = validarCupom(codigo, subtotal);
        return subtotal.multiply(cupom.getPercentualDesconto())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    private CupomResponse toResponse(Cupom c) {
        return new CupomResponse(
                c.getId(),
                c.getCodigo(),
                c.getPercentualDesconto(),
                c.getValorMinimoPedido(),
                c.getValidoAte(),
                c.isAtivo()
        );
    }
}
