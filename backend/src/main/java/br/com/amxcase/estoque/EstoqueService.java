package br.com.amxcase.estoque;

import br.com.amxcase.catalogo.produto.Produto;
import br.com.amxcase.catalogo.produto.ProdutoRepository;
import br.com.amxcase.estoque.dto.*;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EstoqueService {

    private final VariacaoProdutoRepository variacaoRepository;
    private final MovimentacaoEstoqueRepository movimentacaoRepository;
    private final ProdutoRepository produtoRepository;

    public EstoqueService(
            VariacaoProdutoRepository variacaoRepository,
            MovimentacaoEstoqueRepository movimentacaoRepository,
            ProdutoRepository produtoRepository
    ) {
        this.variacaoRepository = variacaoRepository;
        this.movimentacaoRepository = movimentacaoRepository;
        this.produtoRepository = produtoRepository;
    }

    @Transactional(readOnly = true)
    public List<EstoqueResumoResponse> listarResumo(Long produtoId, boolean somenteBaixo) {
        return variacaoRepository.buscarComProduto(produtoId).stream()
                .filter(v -> !somenteBaixo || (v.isAtivo() && v.isEstoqueBaixo()))
                .map(this::toResumo)
                .toList();
    }

    @Transactional(readOnly = true)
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

    @Transactional(readOnly = true)
    public List<MovimentacaoResponse> listarMovimentacoes(Long variacaoId) {
        return movimentacaoRepository.buscarHistorico(variacaoId).stream()
                .map(m -> new MovimentacaoResponse(
                        m.getId(),
                        m.getVariacaoProduto().getId(),
                        m.getVariacaoProduto().getSku(),
                        m.getVariacaoProduto().getProduto().getNome(),
                        m.getTipo(),
                        m.getQuantidade(),
                        m.getSaldoAnterior(),
                        m.getSaldoNovo(),
                        m.getMotivo(),
                        m.getReferenciaPedidoId(),
                        m.getResponsavel(),
                        m.getCriadoEm()
                ))
                .toList();
    }

    @Transactional
    public EstoqueResumoResponse criarVariacao(VariacaoRequest request, String responsavel) {
        Produto produto = produtoRepository.findById(request.produtoId())
                .orElseThrow(() -> new NotFoundException("Produto não encontrado"));

        String sku = request.sku().trim().toUpperCase();
        if (variacaoRepository.existsBySku(sku)) {
            throw new BusinessException("Já existe uma variação com o SKU " + sku);
        }

        String imei = blankToNull(request.imei());
        if (imei != null && variacaoRepository.existsByImei(imei)) {
            throw new BusinessException("Já existe um aparelho cadastrado com o IMEI informado");
        }

        VariacaoProduto variacao = new VariacaoProduto();
        variacao.setProduto(produto);
        variacao.setSku(sku);
        variacao.setModeloCelular(blankToNull(request.modeloCelular()));
        variacao.setCor(blankToNull(request.cor()));
        variacao.setArmazenamento(blankToNull(request.armazenamento()));
        variacao.setImei(imei);
        variacao.setQuantidadeEstoque(0);
        variacao.setEstoqueMinimo(request.estoqueMinimo());
        variacao.setAtivo(true);

        VariacaoProduto salva = variacaoRepository.save(variacao);

        if (request.estoqueInicial() > 0) {
            registrarMovimentacao(
                    new MovimentacaoRequest(
                            salva.getId(),
                            TipoMovimentacao.ENTRADA,
                            request.estoqueInicial(),
                            "Estoque inicial no cadastro da variação",
                            null
                    ),
                    responsavel
            );
        }

        return toResumo(salva);
    }

    @Transactional
    public EstoqueResumoResponse atualizarVariacao(Long id, VariacaoAtualizacaoRequest request) {
        VariacaoProduto variacao = variacaoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Variação de produto não encontrada"));

        String novoImei = blankToNull(request.imei());
        if (novoImei != null && !novoImei.equals(variacao.getImei()) && variacaoRepository.existsByImei(novoImei)) {
            throw new BusinessException("Já existe um aparelho cadastrado com o IMEI informado");
        }

        variacao.setModeloCelular(blankToNull(request.modeloCelular()));
        variacao.setCor(blankToNull(request.cor()));
        variacao.setArmazenamento(blankToNull(request.armazenamento()));
        variacao.setImei(novoImei);
        variacao.setEstoqueMinimo(request.estoqueMinimo());
        if (request.ativo() != null) {
            variacao.setAtivo(request.ativo());
        }

        return toResumo(variacaoRepository.save(variacao));
    }

    @Transactional
    public void registrarMovimentacao(MovimentacaoRequest request, String responsavel) {
        if (request.tipo() != TipoMovimentacao.AJUSTE && request.quantidade() < 1) {
            throw new BusinessException("A quantidade movimentada deve ser maior que zero");
        }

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

    private EstoqueResumoResponse toResumo(VariacaoProduto v) {
        return new EstoqueResumoResponse(
                v.getId(),
                v.getProduto().getId(),
                v.getSku(),
                v.getProduto().getNome(),
                v.getModeloCelular(),
                v.getCor(),
                v.getArmazenamento(),
                v.getImei(),
                v.getQuantidadeEstoque(),
                v.getEstoqueMinimo(),
                v.isEstoqueBaixo(),
                v.isAtivo()
        );
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
