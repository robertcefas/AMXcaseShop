package br.com.amxcase.catalogo.produto;

import br.com.amxcase.catalogo.categoria.Categoria;
import br.com.amxcase.catalogo.categoria.CategoriaRepository;
import br.com.amxcase.catalogo.produto.dto.ProdutoDetalheResponse;
import br.com.amxcase.catalogo.produto.dto.ProdutoFiltro;
import br.com.amxcase.catalogo.produto.dto.ProdutoRequest;
import br.com.amxcase.catalogo.produto.dto.ProdutoResponse;
import br.com.amxcase.estoque.VariacaoProduto;
import br.com.amxcase.estoque.VariacaoProdutoRepository;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import br.com.amxcase.shared.util.SlugUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;
    private final VariacaoProdutoRepository variacaoRepository;

    public ProdutoService(
            ProdutoRepository produtoRepository,
            CategoriaRepository categoriaRepository,
            VariacaoProdutoRepository variacaoRepository
    ) {
        this.produtoRepository = produtoRepository;
        this.categoriaRepository = categoriaRepository;
        this.variacaoRepository = variacaoRepository;
    }

    @Transactional(readOnly = true)
    public List<ProdutoResponse> listar(ProdutoFiltro filtro) {
        String categoria = blankToNull(filtro.categoria());
        String termo = blankToNull(filtro.q());

        List<Produto> produtos = produtoRepository.buscarAtivosComFiltros(categoria, termo);
        if ("menor".equalsIgnoreCase(filtro.ordem())) {
            produtos.sort(Comparator.comparing(this::precoEfetivo));
        } else if ("maior".equalsIgnoreCase(filtro.ordem())) {
            produtos.sort(Comparator.comparing(this::precoEfetivo).reversed());
        } else {
            produtos.sort(Comparator.comparing(Produto::getNome, String.CASE_INSENSITIVE_ORDER));
        }

        return mapComEstoque(produtos);
    }

    @Transactional(readOnly = true)
    public List<ProdutoResponse> listarPromocoes() {
        return mapComEstoque(produtoRepository.findAtivosEmPromocao());
    }

    @Transactional(readOnly = true)
    public ProdutoDetalheResponse buscarDetalhe(Long id) {
        Produto produto = produtoRepository.findById(id)
                .filter(Produto::isAtivo)
                .orElseThrow(() -> new NotFoundException("Produto não encontrado"));

        List<ProdutoDetalheResponse.VariacaoDisponivelDto> variacoes = variacaoRepository
                .findByProdutoIdAndAtivoTrue(produto.getId()).stream()
                .map(v -> new ProdutoDetalheResponse.VariacaoDisponivelDto(
                        v.getId(),
                        v.getSku(),
                        v.getModeloCelular(),
                        v.getCor(),
                        v.getArmazenamento(),
                        v.getQuantidadeEstoque()
                ))
                .toList();

        return new ProdutoDetalheResponse(
                produto.getId(),
                produto.getCategoria().getId(),
                produto.getCategoria().getNome(),
                produto.getNome(),
                produto.getSlug(),
                produto.getDescricao(),
                produto.getMarca(),
                produto.getPreco(),
                produto.getPrecoPromocional(),
                produto.isEmPromocao(),
                produto.isDestaque(),
                produto.getImagemUrl(),
                variacoes
        );
    }

    @Transactional
    public ProdutoResponse criar(ProdutoRequest request) {
        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new NotFoundException("Categoria não encontrada"));

        String slug = SlugUtil.toSlug(request.nome());
        if (produtoRepository.existsBySlug(slug)) {
            throw new BusinessException("Já existe um produto com esse nome/slug");
        }
        validarPrecoPromocional(request);

        Produto produto = new Produto();
        aplicarDados(produto, categoria, slug, request);
        Produto salvo = produtoRepository.save(produto);
        return toResponse(salvo, 0);
    }

    @Transactional
    public ProdutoResponse atualizar(Long id, ProdutoRequest request) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Produto não encontrado"));
        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new NotFoundException("Categoria não encontrada"));

        String novoSlug = SlugUtil.toSlug(request.nome());
        if (!novoSlug.equals(produto.getSlug()) && produtoRepository.existsBySlug(novoSlug)) {
            throw new BusinessException("Já existe outro produto com esse nome/slug");
        }
        validarPrecoPromocional(request);

        aplicarDados(produto, categoria, novoSlug, request);
        Produto salvo = produtoRepository.save(produto);
        int estoque = variacaoRepository.findByProdutoIdAndAtivoTrue(salvo.getId()).stream()
                .mapToInt(VariacaoProduto::getQuantidadeEstoque)
                .sum();
        return toResponse(salvo, estoque);
    }

    @Transactional
    public void desativar(Long id) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Produto não encontrado"));
        produto.setAtivo(false);
        produtoRepository.save(produto);
    }

    private void aplicarDados(Produto produto, Categoria categoria, String slug, ProdutoRequest request) {
        produto.setCategoria(categoria);
        produto.setNome(request.nome().trim());
        produto.setSlug(slug);
        produto.setDescricao(request.descricao());
        produto.setMarca(request.marca());
        produto.setPreco(request.preco());
        produto.setPrecoPromocional(request.precoPromocional());
        produto.setEmPromocao(Boolean.TRUE.equals(request.emPromocao()));
        produto.setDestaque(Boolean.TRUE.equals(request.destaque()));
        produto.setImagemUrl(request.imagemUrl());
        if (request.ativo() != null) {
            produto.setAtivo(request.ativo());
        }
    }

    private void validarPrecoPromocional(ProdutoRequest request) {
        if (Boolean.TRUE.equals(request.emPromocao())) {
            if (request.precoPromocional() == null || request.precoPromocional().compareTo(request.preco()) >= 0) {
                throw new BusinessException("Preço promocional deve ser menor que o preço normal");
            }
        }
    }

    private List<ProdutoResponse> mapComEstoque(List<Produto> produtos) {
        if (produtos.isEmpty()) {
            return List.of();
        }
        List<Long> ids = produtos.stream().map(Produto::getId).toList();
        Map<Long, Integer> estoquePorProduto = variacaoRepository.findByProdutoIdInAndAtivoTrue(ids).stream()
                .collect(Collectors.groupingBy(
                        v -> v.getProduto().getId(),
                        Collectors.summingInt(VariacaoProduto::getQuantidadeEstoque)
                ));

        return produtos.stream()
                .map(p -> toResponse(p, estoquePorProduto.getOrDefault(p.getId(), 0)))
                .toList();
    }

    private ProdutoResponse toResponse(Produto p, int estoqueTotal) {
        return new ProdutoResponse(
                p.getId(),
                p.getNome(),
                p.getSlug(),
                p.getMarca(),
                p.getCategoria().getNome(),
                p.getCategoria().getSlug(),
                p.getPreco(),
                p.getPrecoPromocional(),
                p.isEmPromocao(),
                p.isDestaque(),
                p.getImagemUrl(),
                estoqueTotal
        );
    }

    private BigDecimal precoEfetivo(Produto p) {
        if (p.isEmPromocao() && p.getPrecoPromocional() != null) {
            return p.getPrecoPromocional();
        }
        return p.getPreco();
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
