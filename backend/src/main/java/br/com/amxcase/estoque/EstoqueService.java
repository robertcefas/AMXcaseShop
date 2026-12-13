package br.com.amxcase.estoque;

import br.com.amxcase.estoque.dto.AlertaEstoqueResponse;
import br.com.amxcase.estoque.dto.EstoqueResumoResponse;
import br.com.amxcase.estoque.dto.MovimentacaoRequest;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EstoqueService {

    private final VariacaoProdutoRepository variacaoRepository;
    private final MovimentacaoEstoqueRepository movimentacaoRepository;

    public EstoqueService(
            VariacaoProdutoRepository variacaoRepository,
            MovimentacaoEstoqueRepository movimentacaoRepository
    ) {
        this.variacaoRepository = variacaoRepository;
        this.movimentacaoRepository = movimentacaoRepository;
    }

    public List<EstoqueResumoResponse> listarResumo() {
        return variacaoRepository.findAll().stream()
                .map(v -> new EstoqueResumoResponse(
                        v.getId(),
                        v.getSku(),
                        v.getProduto().getNome(),
                        v.getModeloCelular(),
                        v.getCor(),
                        v.getArmazenamento(),
                        v.getQuantidadeEstoque(),
                        v.getEstoqueMinimo(),
                        v.isEstoqueBaixo()
                ))
                .toList();
    }

    public List<AlertaEstoqueResponse> listarAlertas() {
        return variacaoRepository.findComEstoqueBaixo().stream()
                .map(v -> new AlertaEstoqueResponse(
                        v.getId(),
                        v.getSku(),
                        v.getProduto().getNome(),
                        v.getQuantidadeEstoque(),
                        v.getEstoqueMinimo()
                ))
                .toList();
    }

    @Transactional
    public void registrarMovimentacao(MovimentacaoRequest request, String responsavel) {
        VariacaoProduto variacao = variacaoRepository.findById(request.variacaoProdutoId())
                .orElseThrow(() -> new NotFoundException("Variação de produto não encontrada"));

        int saldoAnterior = variacao.getQuantidadeEstoque();
        int saldoNovo = calcularNovoSaldo(saldoAnterior, request.tipo(), request.quantidade());
        if (saldoNovo < 0) {
            throw new BusinessException("Estoque insuficiente para o SKU " + variacao.getSku());
        }

        variacao.setQuantidadeEstoque(saldoNovo);
        variacaoRepository.save(variacao);

        MovimentacaoEstoque mov = new MovimentacaoEstoque();
        mov.setVariacaoProduto(variacao);
        mov.setTipo(request.tipo());
        mov.setQuantidade(request.quantidade());
        mov.setSaldoAnterior(saldoAnterior);
        mov.setSaldoNovo(saldoNovo);
        mov.setMotivo(request.motivo());
        mov.setReferenciaPedidoId(request.referenciaPedidoId());
        mov.setResponsavel(responsavel);
        movimentacaoRepository.save(mov);
    }

    private int calcularNovoSaldo(int saldoAtual, TipoMovimentacao tipo, int quantidade) {
        return switch (tipo) {
            case ENTRADA, DEVOLUCAO -> saldoAtual + quantidade;
            case SAIDA_VENDA, RESERVA -> saldoAtual - quantidade;
            case AJUSTE -> quantidade;
        };
    }
}
