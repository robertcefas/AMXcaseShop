package br.com.amxcase.cliente;

import br.com.amxcase.cliente.dto.ClienteResponse;
import br.com.amxcase.cliente.dto.EnderecoRequest;
import br.com.amxcase.cliente.dto.EnderecoResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    @GetMapping("/me")
    public ClienteResponse me(Authentication authentication) {
        return clienteService.buscarPerfil(authentication.getName());
    }

    @GetMapping("/me/enderecos")
    public List<EnderecoResponse> listarEnderecos(Authentication authentication) {
        return clienteService.listarEnderecos(authentication.getName());
    }

    @PostMapping("/me/enderecos")
    public ResponseEntity<EnderecoResponse> adicionarEndereco(
            Authentication authentication,
            @Valid @RequestBody EnderecoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(clienteService.adicionarEndereco(authentication.getName(), request));
    }

    @DeleteMapping("/me/enderecos/{id}")
    public ResponseEntity<Void> removerEndereco(
            Authentication authentication,
            @PathVariable Long id
    ) {
        clienteService.removerEndereco(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
