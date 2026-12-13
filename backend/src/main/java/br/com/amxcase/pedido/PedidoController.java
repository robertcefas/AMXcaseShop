package br.com.amxcase.pedido;

import br.com.amxcase.pedido.dto.AtualizarStatusPedidoRequest;
import br.com.amxcase.pedido.dto.CriarPedidoRequest;
import br.com.amxcase.pedido.dto.PedidoResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping("/api/pedidos")
    public ResponseEntity<PedidoResponse> criar(
            Authentication authentication,
            @Valid @RequestBody CriarPedidoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pedidoService.finalizarCompra(authentication.getName(), request));
    }

    @GetMapping("/api/pedidos")
    public List<PedidoResponse> listar(Authentication authentication) {
        return pedidoService.listarDoCliente(authentication.getName());
    }

    @GetMapping("/api/pedidos/{id}")
    public PedidoResponse buscar(Authentication authentication, @PathVariable Long id) {
        return pedidoService.buscarDoCliente(authentication.getName(), id);
    }

    @PostMapping("/api/pedidos/{id}/cancelar")
    public PedidoResponse cancelar(Authentication authentication, @PathVariable Long id) {
        return pedidoService.cancelarPorCliente(authentication.getName(), id);
    }

    @PatchMapping("/api/admin/pedidos/{id}/status")
    public PedidoResponse atualizarStatus(
            @PathVariable Long id,
            @Valid @RequestBody AtualizarStatusPedidoRequest request,
            Authentication authentication
    ) {
        return pedidoService.atualizarStatusAdmin(id, request.status(), authentication.getName());
    }
}
