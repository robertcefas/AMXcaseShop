package br.com.amxcase.catalogo.produto;

import br.com.amxcase.catalogo.produto.dto.ProdutoDetalheResponse;
import br.com.amxcase.catalogo.produto.dto.ProdutoFiltro;
import br.com.amxcase.catalogo.produto.dto.ProdutoRequest;
import br.com.amxcase.catalogo.produto.dto.ProdutoResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ProdutoController {

    private final ProdutoService produtoService;

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    @GetMapping("/api/produtos")
    public List<ProdutoResponse> listar(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String ordem
    ) {
        return produtoService.listar(new ProdutoFiltro(categoria, q, ordem));
    }

    @GetMapping("/api/produtos/promocoes")
    public List<ProdutoResponse> promocoes() {
        return produtoService.listarPromocoes();
    }

    @GetMapping("/api/produtos/{id}")
    public ProdutoDetalheResponse buscarDetalhe(@PathVariable Long id) {
        return produtoService.buscarDetalhe(id);
    }

    @PostMapping("/api/admin/produtos")
    public ResponseEntity<ProdutoResponse> criar(@Valid @RequestBody ProdutoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(produtoService.criar(request));
    }

    @PutMapping("/api/admin/produtos/{id}")
    public ProdutoResponse atualizar(
            @PathVariable Long id,
            @Valid @RequestBody ProdutoRequest request
    ) {
        return produtoService.atualizar(id, request);
    }

    @DeleteMapping("/api/admin/produtos/{id}")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {
        produtoService.desativar(id);
        return ResponseEntity.noContent().build();
    }
}
