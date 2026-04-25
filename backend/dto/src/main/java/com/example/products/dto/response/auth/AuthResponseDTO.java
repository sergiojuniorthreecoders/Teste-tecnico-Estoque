package com.example.products.dto.response.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@Schema(description = "Resposta de autenticação")
public class AuthResponseDTO {

    @Schema(description = "Token JWT de acesso")
    private String token;

    @Schema(description = "Nome do usuário autenticado", example = "admin")
    private String username;

    @Schema(description = "Permissão do usuário", example = "ADMIN", allowableValues = {"USER", "ADMIN"})
    private String role;

    @Schema(description = "Tempo de expiração do token em milissegundos", example = "86400000")
    private long expiresIn;
}
