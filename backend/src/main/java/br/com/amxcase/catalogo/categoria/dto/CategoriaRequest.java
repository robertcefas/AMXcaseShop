package br.com.amxcase.catalogo.categoria.dto;

import jakarta.validation.constraints.NotBlank;

public record CategoriaRequest(
        @NotBlank String nome,
        String descricao,
        String imagemUrl,
        Boolean ativa
) {
}
