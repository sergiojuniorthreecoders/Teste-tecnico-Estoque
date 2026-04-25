package com.example.products.dto.request.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Dados para atualização de perfil")
public class UpdateProfileDTO {

    @Size(max = 100, message = "Nome de exibição deve ter no máximo 100 caracteres")
    @Schema(description = "Nome de exibição (máximo 100 caracteres)", example = "João Silva")
    private String displayName;
}
