package com.example.products.dto.response.product;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(description = "Resposta de erro")
public class ErrorResponseDTO {

    @Schema(description = "Descrição do erro", example = "SKU já cadastrado")
    private String message;

    @Schema(description = "Código identificador do erro", example = "SKU_DUPLICATE")
    private String code;

    @Schema(description = "Campo que originou o erro (quando aplicável)", example = "sku")
    private String field;
}
