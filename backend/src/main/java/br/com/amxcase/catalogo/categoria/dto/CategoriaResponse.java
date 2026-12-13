package br.com.amxcase.catalogo.categoria.dto;

public record CategoriaResponse(
        Long id,
        String nome,
        String slug,
        String descricao,
        String imagemUrl,
        boolean ativa
) {
}
