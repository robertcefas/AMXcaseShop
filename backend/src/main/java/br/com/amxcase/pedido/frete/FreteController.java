package br.com.amxcase.pedido.frete;

import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/frete")
public class FreteController {

    private final FreteService freteService;

    public FreteController(FreteService freteService) {
        this.freteService = freteService;
    }

    public record CalcularFreteRequest(@NotBlank String cep) {}

    @PostMapping("/calcular")
    public List<FreteService.OpcaoFrete> calcular(@Valid @RequestBody CalcularFreteRequest request) {
        return freteService.listarOpcoes(request.cep());
    }
}
