package br.com.amxcase.catalogo.produto.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ProdutoRequest(
        @NotNull Long categoriaId,
        @NotBlank String nome,
        String descricao,
        String marca,
        @NotNull @DecimalMin("0.01") BigDecimal preco,
        BigDecimal precoPromocional,
        Boolean emPromocao,
        Boolean destaque,
        String imagemUrl,
        Boolean ativo
) {
}
