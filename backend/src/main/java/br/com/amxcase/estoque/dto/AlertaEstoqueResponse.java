package br.com.amxcase.estoque.dto;

public record AlertaEstoqueResponse(
        Long variacaoId,
        String sku,
        String nomeProduto,
        Integer quantidadeAtual,
        Integer estoqueMinimo
) {
}
