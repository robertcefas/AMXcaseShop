package br.com.amxcase.config.loja;

import jakarta.validation.constraints.NotBlank;

public record ContatoLojaDto(
        @NotBlank String whatsappNumero,
        @NotBlank String whatsappExibicao,
        @NotBlank String instagramUrl
) {
}
