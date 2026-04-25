package com.example.products.dto.request.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "Dados para alteração de permissão do usuário")
public class UpdateRoleDTO {

    @NotNull(message = "Permissão é obrigatória")
    @Schema(description = "Nova permissão do usuário", example = "ADMIN", allowableValues = {"USER", "ADMIN"})
    private String role;
}
