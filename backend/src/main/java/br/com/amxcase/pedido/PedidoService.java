package br.com.amxcase.pedido;

import br.com.amxcase.carrinho.Carrinho;
import br.com.amxcase.carrinho.CarrinhoService;
import br.com.amxcase.carrinho.ItemCarrinho;
import br.com.amxcase.cliente.Cliente;
import br.com.amxcase.cliente.ClienteRepository;
import br.com.amxcase.cliente.Endereco;
import br.com.amxcase.cliente.EnderecoRepository;
import br.com.amxcase.estoque.EstoqueService;
import br.com.amxcase.estoque.TipoMovimentacao;
import br.com.amxcase.estoque.dto.MovimentacaoRequest;
import br.com.amxcase.pedido.cupom.CupomService;
import br.com.amxcase.pedido.dto.CriarPedidoRequest;
import br.com.amxcase.pedido.dto.PedidoResponse;
import br.com.amxcase.pedido.frete.FreteService;
import br.com.amxcase.pedido.pagamento.PagamentoService;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ClienteRepository clienteRepository;
    private final EnderecoRepository enderecoRepository;
    private final CarrinhoService carrinhoService;
    private final CupomService cupomService;
    private final FreteService freteService;
    private final PagamentoService pagamentoService;
    private final EstoqueService estoqueService;

    public PedidoService(
            PedidoRepository pedidoRepository,
            ClienteRepository clienteRepository,
            EnderecoRepository enderecoRepository,
            CarrinhoService carrinhoService,
            CupomService cupomService,
            FreteService freteService,
            PagamentoService pagamentoService,
            EstoqueService estoqueService
    ) {
        this.pedidoRepository = pedidoRepository;
        this.clienteRepository = clienteRepository;
        this.enderecoRepository = enderecoRepository;
        this.carrinhoService = carrinhoService;
        this.cupomService = cupomService;
        this.freteService = freteService;
        this.pagamentoService = pagamentoService;
        this.estoqueService = estoqueService;
    }

    @Transactional
    public PedidoResponse finalizarCompra(String email, CriarPedidoRequest request) {
        Cliente cliente = buscarCliente(email);
        Carrinho carrinho = carrinhoService.obterEntidadePorEmail(email);

        if (carrinho.getItens().isEmpty()) {
            throw new BusinessException("Seu carrinho está vazio");
        }

        String tipoFrete = request.tipoFrete().trim().toUpperCase(Locale.ROOT);
        BigDecimal valorFrete = freteService.calcularValor(tipoFrete);
        Endereco endereco = resolverEndereco(cliente.getId(), tipoFrete, request.enderecoId());
        String formaPagamento = pagamentoService.validarFormaPagamento(request.formaPagamento());

        BigDecimal subtotal = carrinho.getItens().stream()
                .map(i -> i.getPrecoUnitario().multiply(BigDecimal.valueOf(i.getQuantidade())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal valorDesconto = cupomService.calcularDesconto(carrinho.getCupomCodigo(), subtotal);
        BigDecimal valorTotal = subtotal.subtract(valorDesconto).max(BigDecimal.ZERO).add(valorFrete);

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setEndereco(endereco);
        pedido.setStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
        pedido.setTipoFrete(tipoFrete);
        pedido.setValorFrete(valorFrete);
        pedido.setValorDesconto(valorDesconto);
        pedido.setValorTotal(valorTotal);
        pedido.setFormaPagamento(formaPagamento);

        for (ItemCarrinho itemCarrinho : carrinho.getItens()) {
            ItemPedido itemPedido = new ItemPedido();
            itemPedido.setPedido(pedido);
            itemPedido.setVariacaoProduto(itemCarrinho.getVariacaoProduto());
            itemPedido.setQuantidade(itemCarrinho.getQuantidade());
            itemPedido.setPrecoUnitario(itemCarrinho.getPrecoUnitario());
            pedido.getItens().add(itemPedido);
        }

        Pedido salvo = pedidoRepository.save(pedido);

        for (ItemPedido item : salvo.getItens()) {
            estoqueService.registrarMovimentacao(
                    new MovimentacaoRequest(
                            item.getVariacaoProduto().getId(),
                            TipoMovimentacao.SAIDA_VENDA,
                            item.getQuantidade(),
                            "Venda - Pedido #" + salvo.getId(),
                            salvo.getId()
                    ),
                    email
            );
        }

        carrinhoService.limparCarrinho(carrinho);
        return toResponse(salvo);
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarDoCliente(String email) {
        Cliente cliente = buscarCliente(email);
        return pedidoRepository.findByClienteIdOrderByCriadoEmDesc(cliente.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PedidoResponse buscarDoCliente(String email, Long pedidoId) {
        Cliente cliente = buscarCliente(email);
        Pedido pedido = pedidoRepository.findByIdAndClienteId(pedidoId, cliente.getId())
                .orElseThrow(() -> new NotFoundException("Pedido não encontrado"));
        return toResponse(pedido);
    }

    @Transactional
    public PedidoResponse cancelarPorCliente(String email, Long pedidoId) {
        Cliente cliente = buscarCliente(email);
        Pedido pedido = pedidoRepository.findByIdAndClienteId(pedidoId, cliente.getId())
                .orElseThrow(() -> new NotFoundException("Pedido não encontrado"));

        if (pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO && pedido.getStatus() != StatusPedido.PAGO) {
            throw new BusinessException("Não é possível cancelar um pedido com status " + pedido.getStatus());
        }

        return cancelarEDevolverEstoque(pedido, email);
    }

    @Transactional
    public PedidoResponse atualizarStatusAdmin(Long pedidoId, StatusPedido novoStatus, String responsavel) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new NotFoundException("Pedido não encontrado"));

        if (pedido.getStatus() == StatusPedido.CANCELADO) {
            throw new BusinessException("Pedido já está cancelado");
        }
        if (novoStatus == StatusPedido.CANCELADO) {
            return cancelarEDevolverEstoque(pedido, responsavel);
        }

        pedido.setStatus(novoStatus);
        return toResponse(pedidoRepository.save(pedido));
    }

    private PedidoResponse cancelarEDevolverEstoque(Pedido pedido, String responsavel) {
        pedido.setStatus(StatusPedido.CANCELADO);
        Pedido salvo = pedidoRepository.save(pedido);

        for (ItemPedido item : salvo.getItens()) {
            estoqueService.registrarMovimentacao(
                    new MovimentacaoRequest(
                            item.getVariacaoProduto().getId(),
                            TipoMovimentacao.DEVOLUCAO,
                            item.getQuantidade(),
                            "Cancelamento - Pedido #" + salvo.getId(),
                            salvo.getId()
                    ),
                    responsavel
            );
        }
        return toResponse(salvo);
    }

    private Endereco resolverEndereco(Long clienteId, String tipoFrete, Long enderecoId) {
        if ("RETIRADA".equals(tipoFrete)) {
            return null;
        }
        if (enderecoId == null) {
            throw new BusinessException("Selecione um endereço de entrega para " + tipoFrete);
        }
        return enderecoRepository.findByIdAndClienteId(enderecoId, clienteId)
                .orElseThrow(() -> new NotFoundException("Endereço de entrega não encontrado"));
    }

    private Cliente buscarCliente(String email) {
        return clienteRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Cliente não encontrado"));
    }

    private PedidoResponse toResponse(Pedido p) {
        List<PedidoResponse.ItemPedidoResponse> itens = p.getItens().stream()
                .map(i -> new PedidoResponse.ItemPedidoResponse(
                        i.getVariacaoProduto().getId(),
                        i.getVariacaoProduto().getSku(),
                        i.getVariacaoProduto().getProduto().getNome(),
                        i.getQuantidade(),
                        i.getPrecoUnitario()
                ))
                .toList();

        return new PedidoResponse(
                p.getId(),
                p.getStatus(),
                p.getTipoFrete(),
                p.getValorFrete(),
                p.getValorDesconto(),
                p.getValorTotal(),
                p.getFormaPagamento(),
                p.getCriadoEm(),
                itens
        );
    }
}
