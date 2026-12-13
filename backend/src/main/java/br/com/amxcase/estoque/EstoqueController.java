package br.com.amxcase.estoque;

import br.com.amxcase.estoque.dto.AlertaEstoqueResponse;
import br.com.amxcase.estoque.dto.EstoqueResumoResponse;
import br.com.amxcase.estoque.dto.MovimentacaoRequest;
import jakarta.validation.Valid;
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
    public List<EstoqueResumoResponse> listar() {
        return estoqueService.listarResumo();
    }

    @GetMapping("/alertas")
    public List<AlertaEstoqueResponse> alertas() {
        return estoqueService.listarAlertas();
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
