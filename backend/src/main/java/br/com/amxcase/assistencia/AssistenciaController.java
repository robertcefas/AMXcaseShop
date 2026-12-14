package br.com.amxcase.assistencia;

import br.com.amxcase.assistencia.dto.ServicoTecnicoRequest;
import br.com.amxcase.assistencia.dto.ServicoTecnicoResponse;
import br.com.amxcase.assistencia.dto.SolicitacaoRequest;
import br.com.amxcase.assistencia.dto.SolicitacaoResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class AssistenciaController {

    private final AssistenciaService assistenciaService;

    public AssistenciaController(AssistenciaService assistenciaService) {
        this.assistenciaService = assistenciaService;
    }

    public record AtualizarStatusSolicitacaoRequest(@NotBlank String status) {}

    @GetMapping("/api/servicos")
    public List<ServicoTecnicoResponse> listarServicos() {
        return assistenciaService.listarServicosAtivos();
    }

    @PostMapping("/api/admin/servicos")
    public ResponseEntity<ServicoTecnicoResponse> criarServico(@Valid @RequestBody ServicoTecnicoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(assistenciaService.criarServico(request));
    }

    @PostMapping("/api/assistencia/solicitacoes")
    public ResponseEntity<SolicitacaoResponse> abrirSolicitacao(@Valid @RequestBody SolicitacaoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(assistenciaService.abrirSolicitacao(request));
    }

    @GetMapping("/api/admin/assistencia/solicitacoes")
    public List<SolicitacaoResponse> listarSolicitacoes() {
        return assistenciaService.listarSolicitacoes();
    }

    @PatchMapping("/api/admin/assistencia/solicitacoes/{id}/status")
    public SolicitacaoResponse atualizarStatus(
            @PathVariable Long id,
            @Valid @RequestBody AtualizarStatusSolicitacaoRequest request
    ) {
        return assistenciaService.atualizarStatus(id, request.status());
    }
}
