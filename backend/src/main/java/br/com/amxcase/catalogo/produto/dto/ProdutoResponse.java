package br.com.amxcase.catalogo.produto.dto;

import java.math.BigDecimal;

public record ProdutoResponse(
        Long id,
        String nome,
        String slug,
        String marca,
        String categoria,
        BigDecimal preco,
        BigDecimal precoPromocional,
        boolean emPromocao,
        boolean destaque,
        String imagemUrl
) {
}
