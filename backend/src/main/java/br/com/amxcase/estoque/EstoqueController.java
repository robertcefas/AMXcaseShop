package br.com.amxcase.estoque;

import br.com.amxcase.estoque.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estoque")
public class EstoqueController {

    private final EstoqueService estoqueService;

    public EstoqueController(EstoqueService estoqueService) {
        this.estoqueService = estoqueService;
    }

    @GetMapping
    public List<EstoqueResumoResponse> listar(
            @RequestParam(required = false) Long produtoId,
            @RequestParam(defaultValue = "false") boolean somenteBaixo
    ) {
        return estoqueService.listarResumo(produtoId, somenteBaixo);
    }

    @GetMapping("/alertas")
    public List<AlertaEstoqueResponse> alertas() {
        return estoqueService.listarAlertas();
    }

    @GetMapping("/movimentacoes")
    public List<MovimentacaoResponse> movimentacoes(@RequestParam(required = false) Long variacaoId) {
        return estoqueService.listarMovimentacoes(variacaoId);
    }

    @PostMapping("/variacoes")
    public ResponseEntity<EstoqueResumoResponse> criarVariacao(
            @Valid @RequestBody VariacaoRequest request,
            Authentication authentication
    ) {
        String responsavel = authentication != null ? authentication.getName() : "sistema";
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(estoqueService.criarVariacao(request, responsavel));
    }

    @PutMapping("/variacoes/{id}")
    public EstoqueResumoResponse atualizarVariacao(
            @PathVariable Long id,
            @Valid @RequestBody VariacaoAtualizacaoRequest request
    ) {
        return estoqueService.atualizarVariacao(id, request);
    }

    @PostMapping("/movimentacoes")
    public ResponseEntity<Void> movimentar(
            @Valid @RequestBody MovimentacaoRequest request,
            Authentication authentication
    ) {
        String responsavel = authentication != null ? authentication.getName() : "sistema";
        estoqueService.registrarMovimentacao(request, responsavel);
        return ResponseEntity.noContent().build();
    }
}
