package br.com.amxcase.pedido.cupom;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/cupons")
public class CupomController {

    private final CupomService cupomService;

    public CupomController(CupomService cupomService) {
        this.cupomService = cupomService;
    }

    @GetMapping
    public List<CupomResponse> listar() {
        return cupomService.listar();
    }

    @PostMapping
    public ResponseEntity<CupomResponse> criar(@Valid @RequestBody CupomRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cupomService.criar(request));
    }
}
