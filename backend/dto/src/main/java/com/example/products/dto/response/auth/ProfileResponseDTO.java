package com.example.products.dto.response.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@Schema(description = "Dados do perfil do usuário")
public class ProfileResponseDTO {

    @Schema(description = "ID único do usuário")
    private UUID id;

    @Schema(description = "Nome de usuário", example = "admin")
    private String username;

    @Schema(description = "Nome de exibição", example = "João Silva")
    private String displayName;

    @Schema(description = "Permissão do usuário", example = "ADMIN", allowableValues = {"USER", "ADMIN"})
    private String role;

    @Schema(description = "URL da foto de perfil")
    private String avatarUrl;

    @Schema(description = "Data de criação da conta")
    private LocalDateTime createdAt;
}
