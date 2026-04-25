package com.example.products.dto.request.product;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "Dados do produto")
public class ProductRequestDTO {

    @NotBlank(message = "Nome é obrigatório")
    @Schema(description = "Nome do produto", example = "Luva Cirúrgica")
    private String name;

    @NotBlank(message = "SKU é obrigatório")
    @Schema(description = "Código único do produto", example = "LUV-001")
    private String sku;

    @NotNull(message = "Estoque é obrigatório")
    @Min(value = 0, message = "Estoque deve ser maior ou igual a 0")
    @Schema(description = "Quantidade em estoque", example = "100")
    private Integer stock;

    @NotNull(message = "Status ativo é obrigatório")
    @Schema(description = "Indica se o produto está ativo", example = "true")
    private Boolean active;
}
