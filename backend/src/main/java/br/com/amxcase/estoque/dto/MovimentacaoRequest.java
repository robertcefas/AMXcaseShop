package br.com.amxcase.estoque.dto;

import br.com.amxcase.estoque.TipoMovimentacao;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record MovimentacaoRequest(
        @NotNull Long variacaoProdutoId,
        @NotNull TipoMovimentacao tipo,
        @NotNull @Min(0) Integer quantidade,
        String motivo,
        Long referenciaPedidoId
) {
}
