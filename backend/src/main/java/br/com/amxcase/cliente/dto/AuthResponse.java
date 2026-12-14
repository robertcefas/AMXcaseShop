package br.com.amxcase.cliente.dto;

public record AuthResponse(
        String token,
        Long clienteId,
        String nome,
        String email,
        String perfil
) {
}
