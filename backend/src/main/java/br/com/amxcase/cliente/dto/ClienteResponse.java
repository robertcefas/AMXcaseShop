package br.com.amxcase.cliente.dto;

public record ClienteResponse(
        Long id,
        String nome,
        String email,
        String cpf,
        String telefone,
        String perfil
) {
}
