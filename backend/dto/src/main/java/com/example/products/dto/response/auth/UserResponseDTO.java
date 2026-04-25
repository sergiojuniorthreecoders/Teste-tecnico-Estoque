package com.example.products.dto.response.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@Schema(description = "Dados resumidos do usuário")
public class UserResponseDTO {

    @Schema(description = "ID único do usuário")
    private UUID id;

    @Schema(description = "Nome de usuário", example = "joao_silva")
    private String username;

    @Schema(description = "Permissão do usuário", example = "USER", allowableValues = {"USER", "ADMIN"})
    private String role;

    @Schema(description = "Data de criação da conta")
    private LocalDateTime createdAt;
}
