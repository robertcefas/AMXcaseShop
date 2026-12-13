package br.com.amxcase.carrinho.dto;

import jakarta.validation.constraints.NotBlank;

public record AplicarCupomRequest(@NotBlank String codigo) {
}
