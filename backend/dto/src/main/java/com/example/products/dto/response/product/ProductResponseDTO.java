package com.example.products.dto.response.product;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@Schema(description = "Dados do produto")
public class ProductResponseDTO {

    @Schema(description = "ID único do produto")
    private UUID id;

    @Schema(description = "Nome do produto", example = "Luva Cirúrgica")
    private String name;

    @Schema(description = "Código único do produto", example = "LUV-001")
    private String sku;

    @Schema(description = "Quantidade em estoque", example = "100")
    private Integer stock;

    @Schema(description = "Indica se o produto está ativo", example = "true")
    private Boolean active;

    @Schema(description = "Data de cadastro")
    private LocalDateTime createdAt;

    @Schema(description = "Data da última atualização")
    private LocalDateTime updatedAt;
}
