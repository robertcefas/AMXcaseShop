package br.com.amxcase.estoque.dto;

import br.com.amxcase.estoque.TipoMovimentacao;
import java.time.Instant;

public record MovimentacaoResponse(
        Long id,
        Long variacaoId,
        String sku,
        String nomeProduto,
        TipoMovimentacao tipo,
        Integer quantidade,
        Integer saldoAnterior,
        Integer saldoNovo,
        String motivo,
        Long referenciaPedidoId,
        String responsavel,
        Instant criadoEm
) {
}
