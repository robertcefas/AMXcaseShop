package br.com.amxcase.catalogo.produto;

import br.com.amxcase.catalogo.produto.dto.ProdutoFiltro;
import br.com.amxcase.catalogo.produto.dto.ProdutoResponse;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;

    public ProdutoService(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    public List<ProdutoResponse> listar(ProdutoFiltro filtro) {
        // TODO: aplicar filtros por categoria, busca (q) e ordenação
        return produtoRepository.findByAtivoTrue().stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ProdutoResponse> listarPromocoes() {
        return produtoRepository.findByAtivoTrueAndEmPromocaoTrue().stream()
                .map(this::toResponse)
                .toList();
    }

    private ProdutoResponse toResponse(Produto p) {
        return new ProdutoResponse(
                p.getId(),
                p.getNome(),
                p.getSlug(),
                p.getMarca(),
                p.getCategoria().getNome(),
                p.getPreco(),
                p.getPrecoPromocional(),
                p.isEmPromocao(),
                p.isDestaque(),
                p.getImagemUrl()
        );
    }
}
