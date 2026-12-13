package br.com.amxcase.carrinho.dto;

import java.math.BigDecimal;
import java.util.List;

public record CarrinhoResponse(
        Long carrinhoId,
        String cupomCodigo,
        BigDecimal subtotal,
        BigDecimal valorDesconto,
        BigDecimal total,
        List<ItemCarrinhoResponse> itens
) {
    public record ItemCarrinhoResponse(
            Long itemId,
            Long variacaoId,
            String sku,
            String nomeProduto,
            String modeloCelular,
            String cor,
            Integer quantidade,
            BigDecimal precoUnitario,
            BigDecimal subtotalItem,
            Integer estoqueDisponivel
    ) {
    }
}
