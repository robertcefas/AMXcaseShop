package br.com.amxcase.carrinho;

import br.com.amxcase.carrinho.dto.AdicionarItemRequest;
import br.com.amxcase.carrinho.dto.AplicarCupomRequest;
import br.com.amxcase.carrinho.dto.AtualizarQuantidadeRequest;
import br.com.amxcase.carrinho.dto.CarrinhoResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/carrinho")
public class CarrinhoController {

    private final CarrinhoService carrinhoService;

    public CarrinhoController(CarrinhoService carrinhoService) {
        this.carrinhoService = carrinhoService;
    }

    @GetMapping
    public CarrinhoResponse obter(Authentication authentication) {
        return carrinhoService.obterResumo(authentication.getName());
    }

    @GetMapping("/itens")
    public List<CarrinhoResponse.ItemCarrinhoResponse> listarItens(Authentication authentication) {
        return carrinhoService.obterResumo(authentication.getName()).itens();
    }

    @PostMapping("/itens")
    public CarrinhoResponse adicionarItem(
            Authentication authentication,
            @Valid @RequestBody AdicionarItemRequest request
    ) {
        return carrinhoService.adicionarItem(authentication.getName(), request);
    }

    @PutMapping("/itens/{itemId}")
    public CarrinhoResponse atualizarQuantidade(
            Authentication authentication,
            @PathVariable Long itemId,
            @Valid @RequestBody AtualizarQuantidadeRequest request
    ) {
        return carrinhoService.atualizarQuantidade(authentication.getName(), itemId, request.quantidade());
    }

    @DeleteMapping("/itens/{itemId}")
    public CarrinhoResponse removerItem(
            Authentication authentication,
            @PathVariable Long itemId
    ) {
        return carrinhoService.removerItem(authentication.getName(), itemId);
    }

    @PostMapping("/cupom")
    public CarrinhoResponse aplicarCupom(
            Authentication authentication,
            @Valid @RequestBody AplicarCupomRequest request
    ) {
        return carrinhoService.aplicarCupom(authentication.getName(), request.codigo());
    }
}
