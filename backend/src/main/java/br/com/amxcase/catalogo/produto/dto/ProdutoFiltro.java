package br.com.amxcase.catalogo.produto.dto;

public record ProdutoFiltro(
        String categoria,
        String q,
        String ordem
) {
}
