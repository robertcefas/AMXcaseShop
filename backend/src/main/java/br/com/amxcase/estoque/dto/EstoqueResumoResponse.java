package br.com.amxcase.estoque.dto;

public record EstoqueResumoResponse(
        Long variacaoId,
        String sku,
        String nomeProduto,
        String modeloCelular,
        String cor,
        String armazenamento,
        Integer quantidadeEstoque,
        Integer estoqueMinimo,
        boolean estoqueBaixo
) {
}
