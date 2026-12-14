package br.com.amxcase.config.loja;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
public class ConfiguracaoLojaController {

    private final ConfiguracaoLojaService service;

    public ConfiguracaoLojaController(ConfiguracaoLojaService service) {
        this.service = service;
    }

    @GetMapping("/api/configuracoes/contato")
    public ContatoLojaDto obterContato() {
        return service.obterContato();
    }

    @PutMapping("/api/admin/configuracoes/contato")
    public ContatoLojaDto atualizarContato(@Valid @RequestBody ContatoLojaDto dto) {
        return service.atualizarContato(dto);
    }
}
