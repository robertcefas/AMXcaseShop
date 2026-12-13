package br.com.amxcase.carrinho;

import br.com.amxcase.carrinho.dto.AdicionarItemRequest;
import br.com.amxcase.carrinho.dto.CarrinhoResponse;
import br.com.amxcase.catalogo.produto.Produto;
import br.com.amxcase.cliente.Cliente;
import br.com.amxcase.cliente.ClienteRepository;
import br.com.amxcase.estoque.VariacaoProduto;
import br.com.amxcase.estoque.VariacaoProdutoRepository;
import br.com.amxcase.pedido.cupom.CupomService;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class CarrinhoService {

    private final CarrinhoRepository carrinhoRepository;
    private final ClienteRepository clienteRepository;
    private final VariacaoProdutoRepository variacaoRepository;
    private final CupomService cupomService;

    public CarrinhoService(
            CarrinhoRepository carrinhoRepository,
            ClienteRepository clienteRepository,
            VariacaoProdutoRepository variacaoRepository,
            CupomService cupomService
    ) {
        this.carrinhoRepository = carrinhoRepository;
        this.clienteRepository = clienteRepository;
        this.variacaoRepository = variacaoRepository;
        this.cupomService = cupomService;
    }

    @Transactional
    public CarrinhoResponse obterResumo(String email) {
        Carrinho carrinho = obterOuCriar(email);
        return toResponse(carrinho);
    }

    @Transactional
    public CarrinhoResponse adicionarItem(String email, AdicionarItemRequest request) {
        Carrinho carrinho = obterOuCriar(email);
        VariacaoProduto variacao = variacaoRepository.findById(request.variacaoProdutoId())
                .filter(VariacaoProduto::isAtivo)
                .orElseThrow(() -> new NotFoundException("Variação de produto não encontrada"));

        if (!variacao.getProduto().isAtivo()) {
            throw new BusinessException("Produto indisponível para compra");
        }

        ItemCarrinho existente = carrinho.getItens().stream()
                .filter(i -> i.getVariacaoProduto().getId().equals(variacao.getId()))
                .findFirst()
                .orElse(null);

        int novaQuantidade = (existente != null ? existente.getQuantidade() : 0) + request.quantidade();
        if (novaQuantidade > variacao.getQuantidadeEstoque()) {
            throw new BusinessException("Estoque insuficiente para o SKU " + variacao.getSku());
        }

        BigDecimal precoUnitario = precoEfetivo(variacao.getProduto());
        if (existente != null) {
            existente.setQuantidade(novaQuantidade);
            existente.setPrecoUnitario(precoUnitario);
        } else {
            ItemCarrinho novo = new ItemCarrinho();
            novo.setCarrinho(carrinho);
            novo.setVariacaoProduto(variacao);
            novo.setQuantidade(novaQuantidade);
            novo.setPrecoUnitario(precoUnitario);
            carrinho.getItens().add(novo);
        }

        carrinho.setAtualizadoEm(Instant.now());
        return toResponse(carrinhoRepository.save(carrinho));
    }

    @Transactional
    public CarrinhoResponse atualizarQuantidade(String email, Long itemId, int quantidade) {
        if (quantidade <= 0) {
            return removerItem(email, itemId);
        }

        Carrinho carrinho = obterOuCriar(email);
        ItemCarrinho item = buscarItemDoCarrinho(carrinho, itemId);
        VariacaoProduto variacao = item.getVariacaoProduto();

        if (quantidade > variacao.getQuantidadeEstoque()) {
            throw new BusinessException("Estoque insuficiente para o SKU " + variacao.getSku());
        }

        item.setQuantidade(quantidade);
        item.setPrecoUnitario(precoEfetivo(variacao.getProduto()));
        carrinho.setAtualizadoEm(Instant.now());
        return toResponse(carrinhoRepository.save(carrinho));
    }

    @Transactional
    public CarrinhoResponse removerItem(String email, Long itemId) {
        Carrinho carrinho = obterOuCriar(email);
        ItemCarrinho item = buscarItemDoCarrinho(carrinho, itemId);
        carrinho.getItens().remove(item);
        carrinho.setAtualizadoEm(Instant.now());
        return toResponse(carrinhoRepository.save(carrinho));
    }

    @Transactional
    public CarrinhoResponse aplicarCupom(String email, String codigo) {
        Carrinho carrinho = obterOuCriar(email);
        BigDecimal subtotal = calcularSubtotal(carrinho);
        if (subtotal.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Adicione itens ao carrinho antes de aplicar um cupom");
        }
        String codigoNormalizado = cupomService.validarCupom(codigo, subtotal).getCodigo();
        carrinho.setCupomCodigo(codigoNormalizado);
        carrinho.setAtualizadoEm(Instant.now());
        return toResponse(carrinhoRepository.save(carrinho));
    }

    @Transactional
    public Carrinho obterEntidadePorEmail(String email) {
        return obterOuCriar(email);
    }

    @Transactional
    public void limparCarrinho(Carrinho carrinho) {
        carrinho.getItens().clear();
        carrinho.setCupomCodigo(null);
        carrinho.setAtualizadoEm(Instant.now());
        carrinhoRepository.save(carrinho);
    }

    private Carrinho obterOuCriar(String email) {
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Cliente não encontrado"));
        return carrinhoRepository.findByClienteId(cliente.getId())
                .orElseGet(() -> {
                    Carrinho novo = new Carrinho();
                    novo.setCliente(cliente);
                    return carrinhoRepository.save(novo);
                });
    }

    private ItemCarrinho buscarItemDoCarrinho(Carrinho carrinho, Long itemId) {
        return carrinho.getItens().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new NotFoundException("Item não encontrado no carrinho"));
    }

    private BigDecimal calcularSubtotal(Carrinho carrinho) {
        return carrinho.getItens().stream()
                .map(i -> i.getPrecoUnitario().multiply(BigDecimal.valueOf(i.getQuantidade())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal precoEfetivo(Produto p) {
        if (p.isEmPromocao() && p.getPrecoPromocional() != null) {
            return p.getPrecoPromocional();
        }
        return p.getPreco();
    }

    private CarrinhoResponse toResponse(Carrinho carrinho) {
        List<CarrinhoResponse.ItemCarrinhoResponse> itensDto = carrinho.getItens().stream()
                .map(i -> {
                    VariacaoProduto v = i.getVariacaoProduto();
                    BigDecimal sub = i.getPrecoUnitario().multiply(BigDecimal.valueOf(i.getQuantidade()));
                    return new CarrinhoResponse.ItemCarrinhoResponse(
                            i.getId(),
                            v.getId(),
                            v.getSku(),
                            v.getProduto().getNome(),
                            v.getModeloCelular(),
                            v.getCor(),
                            i.getQuantidade(),
                            i.getPrecoUnitario(),
                            sub,
                            v.getQuantidadeEstoque()
                    );
                })
                .toList();

        BigDecimal subtotal = calcularSubtotal(carrinho);
        BigDecimal desconto = BigDecimal.ZERO;
        if (carrinho.getCupomCodigo() != null) {
            try {
                desconto = cupomService.calcularDesconto(carrinho.getCupomCodigo(), subtotal);
            } catch (BusinessException ex) {
                carrinho.setCupomCodigo(null);
            }
        }
        BigDecimal total = subtotal.subtract(desconto).max(BigDecimal.ZERO);

        return new CarrinhoResponse(
                carrinho.getId(),
                carrinho.getCupomCodigo(),
                subtotal,
                desconto,
                total,
                itensDto
        );
    }
}
