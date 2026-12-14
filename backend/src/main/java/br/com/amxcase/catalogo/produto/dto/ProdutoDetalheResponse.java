package br.com.amxcase.catalogo.produto.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProdutoDetalheResponse(
        Long id,
        Long categoriaId,
        String categoria,
        String nome,
        String slug,
        String descricao,
        String marca,
        BigDecimal preco,
        BigDecimal precoPromocional,
        boolean emPromocao,
        boolean destaque,
        String imagemUrl,
        List<VariacaoDisponivelDto> variacoes
) {
    public record VariacaoDisponivelDto(
            Long id,
            String sku,
            String modeloCelular,
            String cor,
            String armazenamento,
            Integer quantidadeEstoque
    ) {
    }
}
