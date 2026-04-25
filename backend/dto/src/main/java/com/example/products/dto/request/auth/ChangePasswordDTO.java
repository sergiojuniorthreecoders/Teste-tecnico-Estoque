package com.example.products.dto.request.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Dados para alteração de senha")
public class ChangePasswordDTO {

    @NotBlank(message = "Senha atual é obrigatória")
    @Schema(description = "Senha atual do usuário")
    private String currentPassword;

    @NotBlank(message = "Nova senha é obrigatória")
    @Size(min = 6, message = "Nova senha deve ter pelo menos 6 caracteres")
    @Schema(description = "Nova senha (mínimo 6 caracteres)")
    private String newPassword;
}
