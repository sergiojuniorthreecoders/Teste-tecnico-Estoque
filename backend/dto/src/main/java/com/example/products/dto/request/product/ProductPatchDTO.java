package com.example.products.dto.request.product;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
@Schema(description = "Dados parciais do produto para atualização")
public class ProductPatchDTO {

    @Schema(description = "Nome do produto", example = "Luva Cirúrgica P")
    private String name;

    @Schema(description = "Código único do produto", example = "LUV-002")
    private String sku;

    @Min(value = 0, message = "Estoque deve ser maior ou igual a 0")
    @Schema(description = "Quantidade em estoque", example = "50")
    private Integer stock;

    @Schema(description = "Indica se o produto está ativo", example = "false")
    private Boolean active;
}
