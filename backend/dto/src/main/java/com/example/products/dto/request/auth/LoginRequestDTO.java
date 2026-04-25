package com.example.products.dto.request.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "Dados de login")
public class LoginRequestDTO {

    @NotBlank(message = "Usuário é obrigatório")
    @Schema(description = "Nome de usuário", example = "admin")
    private String username;

    @NotBlank(message = "Senha é obrigatória")
    @Schema(description = "Senha do usuário", example = "admin123")
    private String password;
}
