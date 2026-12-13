package br.com.amxcase.catalogo.produto;

import br.com.amxcase.catalogo.produto.dto.ProdutoFiltro;
import br.com.amxcase.catalogo.produto.dto.ProdutoResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final ProdutoService produtoService;

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    @GetMapping
    public List<ProdutoResponse> listar(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String ordem
    ) {
        return produtoService.listar(new ProdutoFiltro(categoria, q, ordem));
    }

    @GetMapping("/promocoes")
    public List<ProdutoResponse> promocoes() {
        return produtoService.listarPromocoes();
    }
}
