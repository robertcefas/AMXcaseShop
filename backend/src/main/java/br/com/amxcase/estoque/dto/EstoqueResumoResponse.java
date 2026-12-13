package br.com.amxcase.estoque.dto;

public record EstoqueResumoResponse(
        Long variacaoId,
        Long produtoId,
        String sku,
        String nomeProduto,
        String modeloCelular,
        String cor,
        String armazenamento,
        String imei,
        Integer quantidadeEstoque,
        Integer estoqueMinimo,
        boolean estoqueBaixo,
        boolean ativo
) {
}
